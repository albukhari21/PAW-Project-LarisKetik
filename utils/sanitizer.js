// utils/sanitizer.js
// Utilitas sanitasi input untuk membersihkan spasi berlebih dan markup HTML berbahaya

/**
 * Membersihkan teks satu baris:
 * 1. Menghapus blok <script> dan <style> beserta isinya
 * 2. Menghapus tag/markup HTML lainnya (mis. <b>tes</b> -> tes)
 * 3. Merapikan spasi berlebih dan menghapus spasi di awal & akhir (.trim())
 */
const sanitizeText = (value) => {
  if (value === undefined || value === null) return '';

  return String(value)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t\r\n]+/g, ' ')
    .trim();
};

/**
 * Membersihkan teks multi-baris (deskripsi, caption) dengan mempertahankan baris baru (\n)
 */
const sanitizeMultilineText = (value) => {
  if (value === undefined || value === null) return '';

  return String(value)
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]*>/g, '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .trim();
};

/**
 * Membersihkan URL gambar agar hanya mengizinkan protokol http/https atau path lokal /uploads/
 */
const sanitizeUrl = (value) => {
  if (value === undefined || value === null) return '';

  const trimmed = String(value).trim();
  if (!trimmed) return '';

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('http://') ||
    lower.startsWith('https://') ||
    lower.startsWith('/uploads/')
  ) {
    return trimmed;
  }

  return '';
};

/**
 * Mencatat perbandingan nilai input sebelum dan sesudah sanitasi pada terminal server
 */
const logSanitization = (fieldName, rawValue, sanitizedValue) => {
  if (process.env.NODE_ENV === 'test') return;
  if (rawValue === undefined || rawValue === null) return;

  const rawString = String(rawValue);
  if (rawString !== sanitizedValue) {
    console.log(
      `[SANITIZER] Field "${fieldName}" | Sebelum: ${JSON.stringify(rawString)} -> Sesudah: ${JSON.stringify(sanitizedValue)}`
    );
  }
};

module.exports = {
  sanitizeText,
  sanitizeMultilineText,
  sanitizeUrl,
  logSanitization
};
