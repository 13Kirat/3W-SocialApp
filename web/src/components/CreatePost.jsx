import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Card, CircularProgress, IconButton, InputBase, Popover, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEmotionsOutlinedIcon from '@mui/icons-material/EmojiEmotionsOutlined';
import PhotoCameraOutlinedIcon from '@mui/icons-material/PhotoCameraOutlined';
import SendIcon from '@mui/icons-material/Send';
import { api } from '../api/client';
import { prepareImage } from '../utils/image';

const EMOJIS = ['😀', '😂', '😍', '😎', '🤔', '😢', '👍', '🙏', '👏', '💪', '🎉', '🔥', '❤️', '✨', '🏆', '🌄'];
const MAX_LENGTH = 2000;

export default function CreatePost({ inputRef, onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef(null);

  // Object URLs hold memory until revoked.
  useEffect(() => {
    if (!image) return undefined;
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const canPost = Boolean(text.trim() || image) && !submitting;

  const pickImage = async (event) => {
    const [file] = event.target.files;
    event.target.value = ''; // allow picking the same file again
    if (!file) return;
    setError('');
    try {
      setImage(await prepareImage(file));
    } catch (imageError) {
      setError(imageError.message);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setError('');
    const form = new FormData();
    form.append('text', text);
    if (image) form.append('image', image);
    try {
      const { post } = await api.createPost(form);
      setText('');
      setImage(null);
      onCreated(post);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ p: 2 }}>
      <Typography component="h2" sx={{ fontSize: 22, fontWeight: 700, mb: 1 }}>
        Create Post
      </Typography>

      {error && (
        <Alert severity="error" onClose={() => setError('')} sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      <InputBase
        multiline
        fullWidth
        minRows={2}
        maxRows={10}
        inputRef={inputRef}
        placeholder="What's on your mind?"
        value={text}
        onChange={(event) => setText(event.target.value)}
        slotProps={{ input: { 'aria-label': 'Post text', maxLength: MAX_LENGTH } }}
        sx={{ fontSize: 17, borderBottom: 1, borderColor: 'divider', pb: 1, alignItems: 'flex-start' }}
      />

      {image && preview && (
        <Box sx={{ position: 'relative', mt: 1.5 }}>
          <Box component="img" src={preview} alt="Selected upload" sx={{ width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 1 }} />
          <IconButton
            onClick={() => setImage(null)}
            aria-label="Remove image"
            sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(0,0,0,.65)', color: '#fff', '&:hover': { bgcolor: '#000' } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      <Stack direction="row" sx={{ alignItems: 'center', mt: 1.5 }}>
        <input ref={fileInput} type="file" accept="image/*" hidden onChange={pickImage} />
        <IconButton color="primary" onClick={() => fileInput.current.click()} aria-label="Add photo">
          <PhotoCameraOutlinedIcon />
        </IconButton>
        <IconButton color="primary" onClick={(event) => setEmojiAnchor(event.currentTarget)} aria-label="Add emoji">
          <EmojiEmotionsOutlinedIcon />
        </IconButton>
        <Box sx={{ flexGrow: 1 }} />
        <Button
          variant="outlined"
          color="inherit"
          disabled={!canPost}
          onClick={submit}
          startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
          sx={{ px: 3, py: 1 }}
        >
          Post
        </Button>
      </Stack>

      <Popover
        open={Boolean(emojiAnchor)}
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 44px)', p: 1 }}>
          {EMOJIS.map((emoji) => (
            <IconButton key={emoji} onClick={() => setText((value) => (value + emoji).slice(0, MAX_LENGTH))}>
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Popover>
    </Card>
  );
}
