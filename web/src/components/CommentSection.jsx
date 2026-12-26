import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, IconButton, InputBase, Paper, Stack, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import UserAvatar from './UserAvatar';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils/format';

export default function CommentSection({ postId, onCountChange }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const load = async (before) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getComments(postId, before);
      // Keep anything the user added while the request was in flight.
      setComments((current) => {
        const seen = new Set(data.comments.map((comment) => comment.id));
        return [...data.comments, ...current.filter((comment) => !seen.has(comment.id))];
      });
      setHasMore(data.hasMore);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // Loads once when the section is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  /** Shows the comment immediately and rolls it back if the server rejects it. */
  const submit = async (event) => {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;

    const tempId = `pending-${Date.now()}`;
    const pending = { id: tempId, name: user.name, username: user.username, text: value, createdAt: new Date() };
    setComments((list) => [...list, pending]);
    onCountChange((count) => count + 1);
    setText('');
    setError('');

    try {
      const data = await api.addComment(postId, value);
      setComments((list) => list.map((comment) => (comment.id === tempId ? data.comment : comment)));
      onCountChange(() => data.commentsCount);
    } catch (requestError) {
      setComments((list) => list.filter((comment) => comment.id !== tempId));
      onCountChange((count) => count - 1);
      setText(value);
      setError(requestError.message);
    }
  };

  return (
    <Box sx={{ pt: 1.5 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}
      {hasMore && !loading && (
        <Button size="small" onClick={() => load(comments[0].id)}>
          View earlier comments
        </Button>
      )}
      {loading && <CircularProgress size={20} sx={{ display: 'block', mx: 'auto', my: 1 }} />}
      {!loading && !comments.length && !error && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          No comments yet. Start the conversation.
        </Typography>
      )}

      <Stack spacing={1.5} sx={{ mb: 1.5 }}>
        {comments.map((comment) => (
          <Stack key={comment.id} direction="row" spacing={1} sx={{ opacity: comment.id.startsWith('pending') ? 0.6 : 1 }}>
            <UserAvatar name={comment.name} username={comment.username} size={32} />
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>
                {comment.name}{' '}
                <Typography component="span" variant="caption" color="text.secondary">
                  @{comment.username} · {timeAgo(comment.createdAt)}
                </Typography>
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                {comment.text}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>

      <Paper component="form" variant="outlined" onSubmit={submit} sx={{ display: 'flex', alignItems: 'center', pl: 2, borderRadius: 999 }}>
        <InputBase
          fullWidth
          autoFocus
          placeholder="Write a comment..."
          value={text}
          onChange={(event) => setText(event.target.value)}
          slotProps={{ input: { 'aria-label': 'Write a comment', maxLength: 500 } }}
        />
        <IconButton type="submit" color="primary" disabled={!text.trim()} aria-label="Send comment">
          <SendIcon fontSize="small" />
        </IconButton>
      </Paper>
    </Box>
  );
}
