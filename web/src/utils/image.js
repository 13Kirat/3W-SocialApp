const MAX_SIDE = 1280;
const MAX_BYTES = 3 * 1024 * 1024;

/**
 * Downscales and re-encodes a photo before upload, which keeps posts small and
 * the feed fast. GIFs are sent untouched so they stay animated.
 */
export async function prepareImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file');

  if (file.type === 'image/gif') {
    if (file.size > MAX_BYTES) throw new Error('GIF must be 3 MB or smaller');
    return file;
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image format is not supported');
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext('2d');
  context.fillStyle = '#fff'; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  if (!blob) throw new Error('Could not process this image');
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}
