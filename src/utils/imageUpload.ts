export type CompressedImage = {
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  mime: string;
};

const MAX_INPUT_BYTES = 5 * 1024 * 1024;

export async function compressImage(file: File, maxSide: number): Promise<CompressedImage> {
  if (!file.type.startsWith('image/')) throw new Error('mime_tidak_valid');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('mime_tidak_valid');
  if (file.size > MAX_INPUT_BYTES) throw new Error('file_terlalu_besar');

  const bitmap = await createImageBitmap(file);
  let { width, height } = bitmap;
  const scale = Math.min(1, maxSide / Math.max(width, height));
  width = Math.round(width * scale);
  height = Math.round(height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas_gagal');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let blob: Blob | null = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/webp', 0.8);
  });
  if (!blob) {
    blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.8);
    });
  }
  if (!blob) throw new Error('kompresi_gagal');

  const previewUrl = URL.createObjectURL(blob);
  return { blob, previewUrl, width, height, mime: blob.type };
}

export function revokePreview(url: string): void {
  try {
    URL.revokeObjectURL(url);
  } catch {
    // abaikan
  }
}
