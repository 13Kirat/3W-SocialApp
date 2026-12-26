import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import Icon from './Icon';
import IconButton from './IconButton';
import { api } from '../api/client';
import { useTheme } from '../context/ThemeContext';

const MAX_BYTES = 3 * 1024 * 1024;

export default function CreatePost({ inputRef, onCreated }) {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const canPost = Boolean(text.trim() || image) && !submitting;

  const pickImage = async () => {
    // The picker resizes and compresses the photo before we receive it.
    const result = await launchImageLibrary({ mediaType: 'photo', maxWidth: 1280, maxHeight: 1280, quality: 0.8 });
    if (result.didCancel) return;
    const asset = result.assets?.[0];
    if (!asset) return Alert.alert('Could not open that image', result.errorMessage);
    if (asset.fileSize > MAX_BYTES) return Alert.alert('Image too large', 'Please choose an image up to 3 MB.');
    setImage(asset);
  };

  const submit = async () => {
    setSubmitting(true);
    const form = new FormData();
    form.append('text', text);
    if (image) {
      form.append('image', { uri: image.uri, type: image.type, name: image.fileName || 'photo.jpg' });
    }
    try {
      const { post } = await api.createPost(form);
      setText('');
      setImage(null);
      onCreated(post);
    } catch (error) {
      Alert.alert('Could not post', error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Create Post</Text>
      <TextInput
        ref={inputRef}
        style={[styles.input, { color: colors.text, borderColor: colors.border }]}
        placeholder="What's on your mind?"
        placeholderTextColor={colors.muted}
        value={text}
        onChangeText={setText}
        maxLength={2000}
        multiline
      />

      {image && (
        <View style={styles.previewBox}>
          <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="cover" />
          <IconButton
            name="close"
            label="Remove image"
            color="#fff"
            size={20}
            onPress={() => setImage(null)}
            style={styles.remove}
          />
        </View>
      )}

      <View style={styles.actions}>
        <IconButton name="camera-outline" label="Add photo" color={colors.primary} size={28} onPress={pickImage} />
        <Pressable
          accessibilityRole="button"
          disabled={!canPost}
          onPress={submit}
          style={[styles.post, { borderColor: colors.border }, !canPost && styles.disabled]}>
          {submitting ? (
            <ActivityIndicator size="small" color={colors.text} />
          ) : (
            <Icon name="send" size={18} color={colors.text} />
          )}
          <Text style={[styles.postLabel, { color: colors.text }]}>Post</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 20, padding: 16 },
  title: { fontSize: 21, fontWeight: '700' },
  input: { minHeight: 64, fontSize: 16, textAlignVertical: 'top', borderBottomWidth: 1, paddingHorizontal: 0 },
  previewBox: { marginTop: 12 },
  preview: { width: '100%', height: 200, borderRadius: 12 },
  remove: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 16, padding: 6 },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  post: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 10 },
  postLabel: { fontWeight: '700' },
  disabled: { opacity: 0.45 },
});
