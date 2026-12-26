const mongoose = require('mongoose');

const { ObjectId } = mongoose.Schema.Types;

const likeSchema = new mongoose.Schema(
  {
    user: { type: ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema({
  user: { type: ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  name: { type: String, required: true },
  text: { type: String, required: true, trim: true, maxlength: 500 },
  createdAt: { type: Date, default: Date.now },
});

const postSchema = new mongoose.Schema(
  {
    // Author name and username are copied here so the feed needs no join.
    author: { type: ObjectId, ref: 'User', required: true },
    authorName: { type: String, required: true },
    authorUsername: { type: String, required: true },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    // The image lives in the post document (the project allows only two
    // collections). It is excluded from queries unless asked for.
    image: {
      type: { data: Buffer, contentType: String },
      select: false,
    },
    hasImage: { type: Boolean, default: false },
    likes: [likeSchema],
    comments: [commentSchema],
    // Counters are stored so that "most liked/commented" can use an index.
    likesCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

postSchema.index({ author: 1, _id: -1 });
postSchema.index({ likesCount: -1, _id: -1 });
postSchema.index({ commentsCount: -1, _id: -1 });

module.exports = mongoose.model('Post', postSchema);
