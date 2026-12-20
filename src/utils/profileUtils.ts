/**
 * Generates 2 uppercase initials derived from a user's full name.
 * Examples:
 *  - "Aslam TK" -> "AT"
 *  - "Safwa VK" -> "SV"
 *  - "Principal" -> "PR"
 *  - "" -> "U"
 */
export function getUserInitials(name?: string | null): string {
  const cleaned = String(name || '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!cleaned) return 'U';

  const parts = cleaned.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    const first = parts[0].charAt(0);
    const second = parts[1].charAt(0);
    return `${first}${second}`.toUpperCase();
  }

  return parts[0].slice(0, 2).toUpperCase();
}

/**
 * Compresses an uploaded image File into a lightweight base64 JPEG data URL
 * so profile photos can be stored directly inside Firestore user documents
 * without requiring separate Firebase Storage authentication rules.
 */
export function compressImageToDataUrl(
  file: File,
  maxSize = 256,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file could not be decoded as an image.'));
      img.onload = () => {
        const { width, height } = img;
        let targetW = width;
        let targetH = height;

        // Center-crop square avatar or scale down preserving aspect ratio
        const minSide = Math.min(width, height);
        const sx = (width - minSide) / 2;
        const sy = (height - minSide) / 2;

        if (minSide > maxSize) {
          targetW = maxSize;
          targetH = maxSize;
        } else {
          targetW = minSide;
          targetH = minSide;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable for image compression.'));
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetW, targetH);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}
