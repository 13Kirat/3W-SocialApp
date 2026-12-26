import { memo, useState } from 'react';
import {
  Box, Button, Card, Dialog, DialogContent, DialogTitle, Divider, IconButton, Menu, MenuItem, Stack, Typography,
} from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlined';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import CommentSection from './CommentSection';
import UserAvatar from './UserAvatar';
import { api, assetUrl } from '../api/client';
import { likedBySummary, timeAgo } from '../utils/format';

const PREVIEW_LENGTH = 240;

/** Highlights #hashtags. React escapes the text, so no HTML is ever injected. */
const withHashtags = (text) =>
  text.split(/(#[\p{L}\p{N}_]+)/u).map((part, index) =>
    index % 2 ? (
      <Box component="span" key={index} sx={{ color: 'primary.main', fontWeight: 600 }}>
        {part}
      </Box>
    ) : (
      part
    )
  );

function PostCard({ post, onUpdate, onRemove, onFollow, onError }) {
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [likers, setLikers] = useState(null);
  const [likePending, setLikePending] = useState(false);

  const isLong = post.text.length > PREVIEW_LENGTH;
  const visibleText = isLong && !expanded ? `${post.text.slice(0, PREVIEW_LENGTH)}…` : post.text;

  // Optimistic: the heart changes at once and reverts if the request fails.
  const toggleLike = async () => {
    if (likePending) return;
    setLikePending(true);
    const liked = !post.likedByMe;
    const { likedByMe, likesCount, likedBy } = post;
    onUpdate(post.id, { likedByMe: liked, likesCount: likesCount + (liked ? 1 : -1) });
    try {
      onUpdate(post.id, await api.setLike(post.id, liked));
    } catch (error) {
      onUpdate(post.id, { likedByMe, likesCount, likedBy });
      onError(error.message);
    } finally {
      setLikePending(false);
    }
  };

  const toggleFollow = async () => {
    const follow = !post.isFollowingAuthor;
    onFollow(post.author.id, follow);
    try {
      await api.setFollow(post.author.id, follow);
    } catch (error) {
      onFollow(post.author.id, !follow);
      onError(error.message);
    }
  };

  const deletePost = async () => {
    setMenuAnchor(null);
    if (!window.confirm('Delete this post?')) return;
    try {
      await api.deletePost(post.id);
      onRemove(post.id);
    } catch (error) {
      onError(error.message);
    }
  };

  const openLikers = async () => {
    try {
      setLikers((await api.getLikes(post.id)).usernames);
    } catch (error) {
      onError(error.message);
    }
  };

  const share = async () => {
    const content = [post.text, post.imageUrl && assetUrl(post.imageUrl)].filter(Boolean).join('\n');
    try {
      if (navigator.share) await navigator.share({ text: content });
      else {
        await navigator.clipboard.writeText(content);
        onError('Post copied to clipboard', 'success');
      }
    } catch (error) {
      if (error.name !== 'AbortError') onError('Could not share this post');
    }
  };

  return (
    <Card component="article" sx={{ p: 2 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <UserAvatar name={post.author.name} username={post.author.username} size={48} />
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 700 }}>
            {post.author.name}
          </Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            @{post.author.username}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="p">
            {timeAgo(post.createdAt)}
          </Typography>
        </Box>
        {!post.isMine && (
          <Button size="small" variant={post.isFollowingAuthor ? 'contained' : 'outlined'} onClick={toggleFollow}>
            {post.isFollowingAuthor ? 'Following' : 'Follow'}
          </Button>
        )}
        {post.isMine && (
          <IconButton onClick={(event) => setMenuAnchor(event.currentTarget)} aria-label="Post options">
            <MoreHorizIcon />
          </IconButton>
        )}
      </Stack>

      {post.text && (
        <Typography sx={{ mt: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
          {withHashtags(visibleText)}
        </Typography>
      )}
      {isLong && (
        <Button size="small" onClick={() => setExpanded((value) => !value)} sx={{ px: 0 }}>
          {expanded ? 'Show less' : 'Read more'}
        </Button>
      )}

      {post.imageUrl && (
        <Box
          component="img"
          src={assetUrl(post.imageUrl)}
          alt={`Posted by ${post.author.name}`}
          loading="lazy"
          sx={{ display: 'block', width: '100%', maxHeight: 520, objectFit: 'contain', mt: 1.5, borderRadius: 1, bgcolor: 'action.hover' }}
        />
      )}

      {post.likesCount > 0 && post.likedBy.length > 0 && (
        <Button size="small" color="inherit" onClick={openLikers} sx={{ px: 0, mt: 1, color: 'text.secondary', textAlign: 'left' }}>
          {likedBySummary(post.likedBy, post.likesCount)}
        </Button>
      )}

      <Divider sx={{ my: 1 }} />

      <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
        <Button
          color="inherit"
          onClick={toggleLike}
          aria-label={`Like (${post.likesCount})`}
          aria-pressed={post.likedByMe}
          startIcon={post.likedByMe ? <FavoriteIcon sx={{ color: '#ff3b6b' }} /> : <FavoriteBorderIcon />}
        >
          {post.likesCount}
        </Button>
        <Button
          color="inherit"
          onClick={() => setShowComments((value) => !value)}
          aria-label={`Comments (${post.commentsCount})`}
          aria-expanded={showComments}
          startIcon={<ChatBubbleOutlineIcon />}
        >
          {post.commentsCount}
        </Button>
        <IconButton onClick={share} aria-label="Share">
          <ShareOutlinedIcon />
        </IconButton>
      </Stack>

      {showComments && (
        <CommentSection
          postId={post.id}
          onCountChange={(next) => onUpdate(post.id, (current) => ({ commentsCount: next(current.commentsCount) }))}
        />
      )}

      <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
        <MenuItem onClick={deletePost} sx={{ color: 'error.main' }}>
          Delete post
        </MenuItem>
      </Menu>

      <Dialog open={Boolean(likers)} onClose={() => setLikers(null)} fullWidth maxWidth="xs">
        <DialogTitle>Liked by</DialogTitle>
        <DialogContent>
          {likers?.map((username) => (
            <Stack key={username} direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 0.75 }}>
              <UserAvatar name={username} username={username} size={32} />
              <Typography>@{username}</Typography>
            </Stack>
          ))}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

export default memo(PostCard);
