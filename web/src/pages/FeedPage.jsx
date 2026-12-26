import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Fab, Stack, Box } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AppLayout from '../components/AppLayout';
import CreatePost from '../components/CreatePost';
import FeedList from '../components/FeedList';
import FilterChips from '../components/FilterChips';
import SearchBar from '../components/SearchBar';
import { useFeed } from '../hooks/useFeed';

export default function FeedPage() {
  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const feed = useFeed(view, search);
  const composer = useRef(null);
  const { state } = useLocation();
  const navigate = useNavigate();

  // Arriving from the profile page via the "Post" button.
  useEffect(() => {
    if (!state?.compose) return;
    composer.current?.focus();
    navigate('/', { replace: true, state: null });
  }, [state, navigate]);

  const focusComposer = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    composer.current?.focus({ preventScroll: true });
  };

  const handleCreated = (post) => {
    // Show the new post right away. Views it does not belong to switch to "All".
    if (!search && (view === 'all' || view === 'mine')) feed.prependPost(post);
    else {
      setView('all');
      setSearch('');
    }
  };

  return (
    <AppLayout title="Social" onCreate={focusComposer}>
      <Stack spacing={1.5}>
        {/* key resets the input if the search is cleared by publishing a post */}
        <SearchBar key={search} initialValue={search} onSearch={setSearch} />
        <CreatePost
          inputRef={composer}
          onCreated={handleCreated}
        />
        <FilterChips value={view} onChange={setView} />
        <FeedList
          feed={feed}
          emptyMessage={search ? `No posts match "${search}".` : 'No posts here yet. Be the first to share something.'}
        />
      </Stack>

      <Box sx={{ position: 'fixed', bottom: 'calc(80px + env(safe-area-inset-bottom))', right: 'max(16px, calc(50vw - 284px))' }}>
        <Fab color="primary" size="medium" onClick={focusComposer} aria-label="Create post">
          <AddIcon />
        </Fab>
      </Box>
    </AppLayout>
  );
}
