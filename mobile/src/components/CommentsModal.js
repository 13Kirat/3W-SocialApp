import { useEffect, useState } from 'react';
import {
  ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Pressable, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Avatar from './Avatar';
import IconButton from './IconButton';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { timeAgo } from '../utils/format';

/** Bottom sheet with a post's comments, newest at the bottom. */
export default function CommentsModal({ postId, onCountChange, onClose }) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [comments, setComments] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const load = async before => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getComments(postId, before);
      // Keep anything the user added while the request was in flight.
      setComments(current => {
        const seen = new Set(data.comments.map(comment => comment.id));
        return [...data.comments, ...current.filter(comment => !seen.has(comment.id))];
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
    // Loads once when the sheet is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  /** Shows the comment immediately and rolls it back if the server rejects it. */
  const submit = async () => {
    const value = text.trim();
    if (!value) return;

    const tempId = `pending-${Date.now()}`;
    const pending = { id: tempId, name: user.name, username: user.username, text: value, createdAt: new Date() };
    setComments(list => [...list, pending]);
    onCountChange(count => count + 1);
    setText('');
    setError('');

    try {
      const data = await api.addComment(postId, value);
      setComments(list => list.map(comment => (comment.id === tempId ? data.comment : comment)));
      onCountChange(() => data.commentsCount);
    } catch (requestError) {
      setComments(list => list.filter(comment => comment.id !== tempId));
      onCountChange(count => count - 1);
      setText(value);
      setError(requestError.message);
    }
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior="padding">
        <Pressable style={styles.dismiss} onPress={onClose} accessibilityLabel="Close comments" />
        <View style={[styles.sheet, { backgroundColor: colors.card, paddingBottom: insets.bottom + 8 }]}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.text }]}>Comments</Text>
            <IconButton name="close" label="Close" color={colors.muted} onPress={onClose} />
          </View>

          <FlatList
            data={comments}
            keyExtractor={comment => comment.id}
            keyboardShouldPersistTaps="handled"
            ListHeaderComponent={
              <>
                {loading && <ActivityIndicator color={colors.primary} />}
                {hasMore && !loading && (
                  <Pressable onPress={() => load(comments[0].id)}>
                    <Text style={[styles.more, { color: colors.primary }]}>View earlier comments</Text>
                  </Pressable>
                )}
              </>
            }
            ListEmptyComponent={
              loading || error ? null : (
                <Text style={[styles.empty, { color: colors.muted }]}>No comments yet. Start the conversation.</Text>
              )
            }
            renderItem={({ item }) => (
              <View style={[styles.comment, item.id.startsWith('pending') && styles.pending]}>
                <Avatar name={item.name} username={item.username} size={32} />
                <View style={styles.body}>
                  <Text style={[styles.name, { color: colors.text }]}>
                    {item.name}{' '}
                    <Text style={[styles.meta, { color: colors.muted }]}>
                      @{item.username} · {timeAgo(item.createdAt)}
                    </Text>
                  </Text>
                  <Text style={{ color: colors.text }}>{item.text}</Text>
                </View>
              </View>
            )}
          />

          {error ? <Text style={{ color: colors.danger }}>{error}</Text> : null}

          <View style={[styles.inputRow, { borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Write a comment..."
              placeholderTextColor={colors.muted}
              value={text}
              onChangeText={setText}
              onSubmitEditing={submit}
              returnKeyType="send"
              maxLength={500}
            />
            <IconButton name="send" label="Send comment" color={colors.primary} disabled={!text.trim()} onPress={submit} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  dismiss: { flex: 1 },
  sheet: { height: '70%', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 16, paddingTop: 14 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 18, fontWeight: '700' },
  more: { fontWeight: '600', marginBottom: 12 },
  empty: { textAlign: 'center', marginTop: 24 },
  comment: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  pending: { opacity: 0.6 },
  body: { flex: 1 },
  name: { fontWeight: '700' },
  meta: { fontWeight: '400', fontSize: 12 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 999, paddingHorizontal: 16, marginTop: 8 },
  input: { flex: 1, height: 46 },
});
