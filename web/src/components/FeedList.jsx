import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Skeleton, Snackbar, Stack, Typography } from '@mui/material';
import PostCard from './PostCard';

function PostSkeleton() {
  return (
    <Card sx={{ p: 2 }}>
      <Stack direction="row" spacing={1.5} sx={{ mb: 2 }}>
        <Skeleton variant="circular" width={48} height={48} />
        <Skeleton width="40%" height={48} />
      </Stack>
      <Skeleton variant="rounded" height={140} />
    </Card>
  );
}

/** Renders a feed from useFeed() and fetches the next page as the user nears the end. */
export default function FeedList({ feed, emptyMessage }) {
  const { posts, loading, error, hasMore, loadMore, reload, updatePost, removePost, setFollowing } = feed;
  const [notice, setNotice] = useState(null);
  const sentinel = useRef(null);

  const showNotice = useCallback((message, severity = 'error') => setNotice({ message, severity }), []);

  useEffect(() => {
    const node = sentinel.current;
    // Do not auto-retry after an error; the user gets a button instead.
    if (!node || error) return undefined;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), {
      rootMargin: '400px',
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [loadMore, error]);

  return (
    <Stack spacing={1.5}>
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onUpdate={updatePost}
          onRemove={removePost}
          onFollow={setFollowing}
          onError={showNotice}
        />
      ))}

      {loading && <PostSkeleton />}

      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={() => (posts.length ? loadMore() : reload())}>Retry</Button>}>
          {error}
        </Alert>
      )}

      {!loading && !error && !posts.length && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', py: 5 }}>
          {emptyMessage}
        </Typography>
      )}

      {!loading && !hasMore && posts.length > 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
          You're all caught up.
        </Typography>
      )}

      <div ref={sentinel} />

      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={3000}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={notice?.severity || 'info'} variant="filled">
          {notice?.message}
        </Alert>
      </Snackbar>
    </Stack>
  );
}
