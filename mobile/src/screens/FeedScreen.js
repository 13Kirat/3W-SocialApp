import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import BottomBar from '../components/BottomBar';
import CreatePost from '../components/CreatePost';
import FeedList from '../components/FeedList';
import FilterChips from '../components/FilterChips';
import Header from '../components/Header';
import IconButton from '../components/IconButton';
import SearchBar from '../components/SearchBar';
import { useTheme } from '../context/ThemeContext';
import { useFeed } from '../hooks/useFeed';

export default function FeedScreen({ navigation, route }) {
  const { colors } = useTheme();
  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const feed = useFeed(view, search);
  const list = useRef(null);
  const composer = useRef(null);

  const focusComposer = () => {
    list.current?.scrollToOffset({ offset: 0, animated: true });
    composer.current?.focus();
  };

  // Arriving from the profile screen via the "Post" tab.
  const composeRequest = route.params?.compose;
  useEffect(() => {
    if (composeRequest) focusComposer();
  }, [composeRequest]);

  const handleCreated = post => {
    // Show the new post right away. Views it does not belong to switch to "All".
    if (!search && (view === 'all' || view === 'mine')) feed.prependPost(post);
    else {
      setView('all');
      setSearch('');
    }
  };

  const onTab = tab => {
    if (tab === 'profile') navigation.navigate('Profile');
    else if (tab === 'post') focusComposer();
    else list.current?.scrollToOffset({ offset: 0, animated: true });
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Header title="Social" />
      <View style={styles.screen}>
        <FeedList
          feed={feed}
          listRef={list}
          emptyMessage={search ? `No posts match "${search}".` : 'No posts here yet. Be the first to share something.'}
          header={
            <View style={styles.header}>
              <SearchBar key={search} initialValue={search} onSearch={setSearch} />
              <CreatePost inputRef={composer} onCreated={handleCreated} />
              <FilterChips value={view} onChange={setView} />
            </View>
          }
        />
        <IconButton
          name="plus"
          label="Create post"
          color="#fff"
          size={28}
          onPress={focusComposer}
          style={[styles.fab, { backgroundColor: colors.primary }]}
        />
      </View>
      <BottomBar active="feed" onPress={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { gap: 12 },
  fab: { position: 'absolute', right: 16, bottom: 16, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', elevation: 4 },
});
