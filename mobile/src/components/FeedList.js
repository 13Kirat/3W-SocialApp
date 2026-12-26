import { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import PostCard from './PostCard';
import { useTheme } from '../context/ThemeContext';

/** Virtualised, pull-to-refresh, infinitely scrolling list for a useFeed() result. */
export default function FeedList({ feed, listRef, header, emptyMessage }) {
  const { colors } = useTheme();
  const { posts, loading, error, hasMore, loadMore, reload, updatePost, removePost, setFollowing } = feed;

  const renderItem = useCallback(
    ({ item }) => <PostCard post={item} onUpdate={updatePost} onRemove={removePost} onFollow={setFollowing} />,
    [updatePost, removePost, setFollowing],
  );

  const footer = (
    <View style={styles.footer}>
      {loading && <ActivityIndicator size="large" color={colors.primary} />}
      {error ? (
        <Pressable onPress={() => (posts.length ? loadMore() : reload())}>
          <Text style={[styles.message, { color: colors.danger }]}>{error}</Text>
          <Text style={[styles.retry, { color: colors.primary }]}>Tap to retry</Text>
        </Pressable>
      ) : null}
      {!loading && !error && !posts.length && (
        <Text style={[styles.message, { color: colors.muted }]}>{emptyMessage}</Text>
      )}
      {!loading && !hasMore && posts.length > 0 && (
        <Text style={[styles.message, { color: colors.muted }]}>You're all caught up.</Text>
      )}
    </View>
  );

  return (
    <FlatList
      ref={listRef}
      data={posts}
      keyExtractor={post => post.id}
      renderItem={renderItem}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      keyboardShouldPersistTaps="handled"
      // Do not auto-retry after an error; the user taps instead.
      onEndReached={error ? undefined : loadMore}
      onEndReachedThreshold={0.6}
      refreshing={false}
      onRefresh={() => reload()}
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: 12, gap: 12 },
  footer: { paddingVertical: 16 },
  message: { textAlign: 'center' },
  retry: { textAlign: 'center', fontWeight: '700', marginTop: 6 },
});
