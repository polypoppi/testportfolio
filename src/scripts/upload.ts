// Resize big images in the browser (WebP) so uploads stay small enough for D1, then upload them.
export async function shrink(file: File, max = 1600): Promise<Blob> {
  if (file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.85));
    return blob && blob.type === 'image/webp' && blob.size < file.size ? new File([blob], 'image.webp', { type: 'image/webp' }) : file;
  } catch {
    return file;
  }
}

// Returns the new image's URL, or throws with a readable message.
export async function uploadImage(file: File, max = 1600): Promise<string> {
  const body = new FormData();
  body.append('file', await shrink(file, max));
  const res = await fetch('/api/admin/upload', { method: 'POST', body });
  if (!res.ok) throw new Error((await res.text()) || 'Upload failed');
  return (await res.json()).url;
}
