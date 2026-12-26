import { memo, useState } from 'react';
import { Alert, Image, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Avatar from './Avatar';
import CommentsModal from './CommentsModal';
import Icon from './Icon';
import IconButton from './IconButton';
import { api, assetUrl } from '../api/client';
import { useTheme } from '../context/ThemeContext';
import { likedBySummary, timeAgo } from '../utils/format';

const PREVIEW_LENGTH = 240;

/** Keeps the photo's own shape, within limits so very tall images stay usable. */
function PostImage({ uri }) {
  const [ratio, setRatio] = useState(1);
  return (
    <Image
      source={{ uri }}
      accessibilityLabel="Post image"
      resizeMode="cover"
      style={[styles.image, { aspectRatio: ratio }]}
      onLoad={({ nativeEvent: { source } }) => setRatio(Math.max(0.75, source.width / source.height))}
    />
  );
}

function PostCard({ post, onUpdate, onRemove, onFollow }) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [likePending, setLikePending] = useState(false);

  const isLong = post.text.length > PREVIEW_LENGTH;
  const visibleText = isLong && !expanded ? `${post.text.slice(0, PREVIEW_LENGTH)}…` : post.text;
  const showError = error => Alert.alert('Something went wrong', error.message);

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
      showError(error);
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
      showError(error);
    }
  };

  const confirmDelete = () =>
    Alert.alert('Delete this post?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => api.deletePost(post.id).then(() => onRemove(post.id), showError),
      },
    ]);

  const openLikers = async () => {
    try {
      const { usernames } = await api.getLikes(post.id);
      Alert.alert('Liked by', usernames.map(name => `@${name}`).join('\n'));
    } catch (error) {
      showError(error);
    }
  };

  const share = () => {
    const message = [post.text, post.imageUrl && assetUrl(post.imageUrl)].filter(Boolean).join('\n');
    Share.share({ message }).catch(showError);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Avatar name={post.author.name} username={post.author.username} size={48} />
        <View style={styles.author}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {post.author.name}
          </Text>
          <Text style={{ color: colors.muted }} numberOfLines={1}>
            @{post.author.username}
          </Text>
          <Text style={[styles.time, { color: colors.muted }]}>{timeAgo(post.createdAt)}</Text>
        </View>
        {post.isMine ? (
          <IconButton name="trash-can-outline" label="Delete post" color={colors.muted} onPress={confirmDelete} />
        ) : (
          <Pressable
            accessibilityRole="button"
            onPress={toggleFollow}
            style={[styles.follow, { borderColor: colors.primary }, post.isFollowingAuthor && { backgroundColor: colors.primary }]}>
            <Text style={[styles.followLabel, { color: post.isFollowingAuthor ? '#fff' : colors.primary }]}>
              {post.isFollowingAuthor ? 'Following' : 'Follow'}
            </Text>
          </Pressable>
        )}
      </View>

      {post.text ? (
        <Text style={[styles.text, { color: colors.text }]}>
          {visibleText.split(/(#[\p{L}\p{N}_]+)/u).map((part, index) =>
            index % 2 ? (
              <Text key={index} style={[styles.hashtag, { color: colors.primary }]}>
                {part}
              </Text>
            ) : (
              part
            ),
          )}
        </Text>
      ) : null}
      {isLong && (
        <Pressable onPress={() => setExpanded(value => !value)}>
          <Text style={[styles.more, { color: colors.primary }]}>{expanded ? 'Show less' : 'Read more'}</Text>
        </Pressable>
      )}

      {post.imageUrl && <PostImage uri={assetUrl(post.imageUrl)} />}

      {post.likesCount > 0 && post.likedBy.length > 0 && (
        <Pressable onPress={openLikers}>
          <Text style={[styles.likedBy, { color: colors.muted }]}>{likedBySummary(post.likedBy, post.likesCount)}</Text>
        </Pressable>
      )}

      <View style={[styles.actions, { borderColor: colors.border }]}>
        <Pressable
          style={styles.action}
          onPress={toggleLike}
          accessibilityRole="button"
          accessibilityLabel={`Like (${post.likesCount})`}>
          <Icon
            name={post.likedByMe ? 'heart' : 'heart-outline'}
            size={24}
            color={post.likedByMe ? colors.like : colors.muted}
          />
          <Text style={{ color: colors.muted }}>{post.likesCount}</Text>
        </Pressable>
        <Pressable
          style={styles.action}
          onPress={() => setShowComments(true)}
          accessibilityRole="button"
          accessibilityLabel={`Comments (${post.commentsCount})`}>
          <Icon name="comment-text-outline" size={24} color={colors.muted} />
          <Text style={{ color: colors.muted }}>{post.commentsCount}</Text>
        </Pressable>
        <IconButton name="share-variant-outline" label="Share" color={colors.muted} onPress={share} />
      </View>

      {showComments && (
        <CommentsModal
          postId={post.id}
          onClose={() => setShowComments(false)}
          onCountChange={next => onUpdate(post.id, current => ({ commentsCount: next(current.commentsCount) }))}
        />
      )}
    </View>
  );
}

export default memo(PostCard);

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 20, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  author: { flex: 1 },
  name: { fontSize: 16, fontWeight: '700' },
  time: { fontSize: 12 },
  follow: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  followLabel: { fontWeight: '600' },
  text: { fontSize: 16, lineHeight: 23, marginTop: 12 },
  hashtag: { fontWeight: '600' },
  more: { fontWeight: '600', marginTop: 4 },
  image: { width: '100%', borderRadius: 12, marginTop: 12 },
  likedBy: { fontSize: 13, marginTop: 10 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 12, paddingTop: 12, paddingHorizontal: 8 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 60 },
});
