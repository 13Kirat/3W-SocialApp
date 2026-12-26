import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

export const FEED_VIEWS = [
  { key: 'all', label: 'All Post', params: {} },
  { key: 'following', label: 'Following', params: { filter: 'following' } },
  { key: 'liked', label: 'Most Liked', params: { sort: 'liked' } },
  { key: 'commented', label: 'Most Commented', params: { sort: 'commented' } },
  { key: 'mine', label: 'My Posts', params: { filter: 'mine' } },
];

const PAGE_SIZE = 10;

/** Loads a cursor-paginated feed and keeps it in sync with local actions. */
export function useFeed(viewKey, search) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const controller = useRef(null);

  const load = useCallback(
    async (after = null) => {
      // A newer request replaces any that is still running, so a slow response
      // for an old view can never overwrite the current one.
      controller.current?.abort();
      const current = new AbortController();
      controller.current = current;

      setLoading(true);
      setError('');
      if (!after) {
        setPosts([]);
        setCursor(null);
      }

      try {
        const view = FEED_VIEWS.find((item) => item.key === viewKey);
        const data = await api.getFeed(
          { ...view.params, limit: PAGE_SIZE, ...(search && { q: search }), ...(after && { cursor: after }) },
          current.signal
        );
        setPosts((previous) => {
          if (!after) return data.posts;
          // Counts can change between pages in the "most" views; drop repeats.
          const seen = new Set(previous.map((post) => post.id));
          return [...previous, ...data.posts.filter((post) => !seen.has(post.id))];
        });
        setCursor(data.nextCursor);
      } catch (requestError) {
        if (current.signal.aborted) return;
        setError(requestError.message);
      }
      if (!current.signal.aborted) setLoading(false);
    },
    [viewKey, search]
  );

  useEffect(() => {
    load();
    return () => controller.current?.abort();
  }, [load]);

  const loadMore = useCallback(() => {
    if (cursor && !loading) load(cursor);
  }, [cursor, loading, load]);

  const updatePost = useCallback((id, changes) => {
    setPosts((list) =>
      list.map((post) =>
        post.id === id ? { ...post, ...(typeof changes === 'function' ? changes(post) : changes) } : post
      )
    );
  }, []);

  const prependPost = useCallback((post) => setPosts((list) => [post, ...list]), []);
  const removePost = useCallback((id) => setPosts((list) => list.filter((post) => post.id !== id)), []);
  const setFollowing = useCallback((authorId, value) => {
    setPosts((list) =>
      list.map((post) => (post.author.id === authorId ? { ...post, isFollowingAuthor: value } : post))
    );
  }, []);

  return {
    posts,
    loading,
    error,
    hasMore: Boolean(cursor),
    loadMore,
    reload: load,
    updatePost,
    prependPost,
    removePost,
    setFollowing,
  };
}
