const Post = require('../models/Post');
const HttpError = require('../utils/HttpError');
const { encodeCursor, cursorCondition } = require('../utils/cursor');
const { detectImageType } = require('../utils/image');
const { readString, readObjectId, readLimit } = require('../utils/validate');

const SORT_FIELDS = { latest: null, liked: 'likesCount', commented: 'commentsCount' };

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Fields returned for a post. Full like and comment arrays are never sent with
 * the feed: it only needs counts, three recent likers and "did I like it".
 */
const feedProjection = (userId) => ({
  author: 1,
  authorName: 1,
  authorUsername: 1,
  text: 1,
  hasImage: 1,
  likesCount: 1,
  commentsCount: 1,
  createdAt: 1,
  likedBy: { $slice: [{ $ifNull: ['$likes.username', []] }, -3] },
  likedByMe: userId ? { $in: [userId, { $ifNull: ['$likes.user', []] }] } : { $literal: false },
});

function toFeedItem(post, user) {
  const authorId = String(post.author);
  return {
    id: String(post._id),
    author: { id: authorId, name: post.authorName, username: post.authorUsername },
    text: post.text,
    // Relative path: each client prefixes it with its own API address.
    imageUrl: post.hasImage ? `/api/posts/${post._id}/image` : null,
    likesCount: post.likesCount,
    commentsCount: post.commentsCount,
    likedBy: [...post.likedBy].reverse(),
    likedByMe: post.likedByMe,
    isMine: user ? authorId === user.id : false,
    isFollowingAuthor: user ? user.following.some((id) => String(id) === authorId) : false,
    createdAt: post.createdAt,
  };
}

const toComment = (comment) => ({
  id: String(comment._id),
  username: comment.username,
  name: comment.name,
  text: comment.text,
  createdAt: comment.createdAt,
});

async function getFeed(req, res) {
  const { sort = 'latest', filter = 'all', cursor } = req.query;
  if (!Object.hasOwn(SORT_FIELDS, sort)) throw new HttpError(400, 'Invalid sort option');
  const sortField = SORT_FIELDS[sort];
  const limit = readLimit(req.query.limit, 10, 30);
  const search = readString(req.query.q, 'Search', { max: 100 });

  const conditions = [];
  if (filter !== 'all') {
    if (!['mine', 'following'].includes(filter)) throw new HttpError(400, 'Invalid filter option');
    if (!req.user) throw new HttpError(401, 'Please log in to continue');
    conditions.push({ author: filter === 'mine' ? req.user._id : { $in: req.user.following } });
  }
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    conditions.push({ $or: [{ text: pattern }, { authorName: pattern }, { authorUsername: pattern }] });
  }
  if (cursor) conditions.push(cursorCondition(cursor, sortField));

  // Fetch one extra item to learn whether another page exists.
  const posts = await Post.aggregate([
    { $match: conditions.length ? { $and: conditions } : {} },
    { $sort: sortField ? { [sortField]: -1, _id: -1 } : { _id: -1 } },
    { $limit: limit + 1 },
    { $project: feedProjection(req.user?._id) },
  ]);

  const page = posts.slice(0, limit);
  res.json({
    posts: page.map((post) => toFeedItem(post, req.user)),
    nextCursor: posts.length > limit ? encodeCursor(page.at(-1), sortField) : null,
  });
}

async function createPost(req, res) {
  const text = readString(req.body?.text, 'Text', { max: 2000 });
  const file = req.file;
  if (!text && !file) throw new HttpError(400, 'Write something or add an image');

  let image;
  if (file) {
    const contentType = detectImageType(file.buffer);
    if (!contentType) throw new HttpError(400, 'Only JPG, PNG, GIF or WEBP images are allowed');
    image = { data: file.buffer, contentType };
  }

  const post = await Post.create({
    author: req.user._id,
    authorName: req.user.name,
    authorUsername: req.user.username,
    text,
    image,
    hasImage: Boolean(image),
  });

  res.status(201).json({
    post: toFeedItem({ ...post.toObject(), likedBy: [], likedByMe: false }, req.user),
  });
}

async function deletePost(req, res) {
  const _id = readObjectId(req.params.id, 'post id');
  const { deletedCount } = await Post.deleteOne({ _id, author: req.user._id });
  if (!deletedCount) throw new HttpError(404, 'Post not found, or it is not yours');
  res.status(204).end();
}

async function getImage(req, res) {
  const _id = readObjectId(req.params.id, 'post id');
  const post = await Post.findById(_id).select('+image');
  if (!post?.image?.data) throw new HttpError(404, 'Image not found');
  // A post's image never changes, so clients may cache it for good.
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.type(post.image.contentType).send(post.image.data);
}

/** Like and unlike are separate, idempotent actions so double taps cannot desync. */
function setLike(liked) {
  return async (req, res) => {
    const _id = readObjectId(req.params.id, 'post id');
    const userId = req.user._id;

    // The filter and update run atomically, so a user cannot be counted twice.
    await Post.updateOne(
      { _id, 'likes.user': liked ? { $ne: userId } : userId },
      liked
        ? { $push: { likes: { user: userId, username: req.user.username } }, $inc: { likesCount: 1 } }
        : { $pull: { likes: { user: userId } }, $inc: { likesCount: -1 } },
      { timestamps: false }
    );

    const [post] = await Post.aggregate([{ $match: { _id } }, { $project: feedProjection(userId) }]);
    if (!post) throw new HttpError(404, 'Post not found');
    res.json({ likedByMe: post.likedByMe, likesCount: post.likesCount, likedBy: [...post.likedBy].reverse() });
  };
}

async function getLikes(req, res) {
  const _id = readObjectId(req.params.id, 'post id');
  const post = await Post.findById(_id).select('likes.username').lean();
  if (!post) throw new HttpError(404, 'Post not found');
  res.json({ usernames: post.likes.map((like) => like.username).reverse() });
}

/** Comments are paginated newest-first and returned oldest-to-newest. */
async function getComments(req, res) {
  const _id = readObjectId(req.params.id, 'post id');
  const limit = readLimit(req.query.limit, 10, 50);
  const before = req.query.before ? readObjectId(req.query.before, 'comment id') : null;

  const all = { $ifNull: ['$comments', []] };
  const older = before ? { $filter: { input: all, cond: { $lt: ['$$this._id', before] } } } : all;

  const [post] = await Post.aggregate([
    { $match: { _id } },
    { $project: { comments: { $slice: [older, -(limit + 1)] } } },
  ]);
  if (!post) throw new HttpError(404, 'Post not found');

  const hasMore = post.comments.length > limit;
  res.json({ comments: post.comments.slice(hasMore ? 1 : 0).map(toComment), hasMore });
}

async function addComment(req, res) {
  const _id = readObjectId(req.params.id, 'post id');
  const text = readString(req.body?.text, 'Comment', { min: 1, max: 500 });

  const post = await Post.findByIdAndUpdate(
    _id,
    {
      $push: { comments: { user: req.user._id, username: req.user.username, name: req.user.name, text } },
      $inc: { commentsCount: 1 },
    },
    { returnDocument: 'after', timestamps: false, projection: { commentsCount: 1, comments: { $slice: -1 } } }
  ).lean();
  if (!post) throw new HttpError(404, 'Post not found');

  res.status(201).json({ comment: toComment(post.comments[0]), commentsCount: post.commentsCount });
}

module.exports = {
  getFeed,
  createPost,
  deletePost,
  getImage,
  like: setLike(true),
  unlike: setLike(false),
  getLikes,
  getComments,
  addComment,
};
