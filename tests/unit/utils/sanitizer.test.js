// tests/unit/utils/sanitizer.test.js
const {
  sanitizeText,
  sanitizeMultilineText,
  sanitizeUrl
} = require('../../../utils/sanitizer');

describe('Unit Test - sanitizer utility (Input Sanitization)', () => {
  it('harus menghapus spasi berlebih di awal, akhir, dan tengah teks', () => {
    expect(sanitizeText('   Rizki Ramadan   ')).toBe('Rizki Ramadan');
    expect(sanitizeText('  Kunyit    Asam   Segar  ')).toBe('Kunyit Asam Segar');
  });

  it('harus menghapus tag/markup HTML tanpa merusak isi teks yang valid', () => {
    expect(sanitizeText('<b>tes</b>')).toBe('tes');
    expect(sanitizeText('  <b>Kunyit</b> <i>Asam</i>  ')).toBe('Kunyit Asam');
  });

  it('harus menghapus blok <script> dan <style> beserta isinya', () => {
    expect(sanitizeText('<script>alert(1)</script>Jamu Sehat')).toBe('Jamu Sehat');
    expect(sanitizeText('<script>alert("xss")</script>')).toBe('');
    expect(sanitizeText('<style>body{display:none}</style>Beras Kencur')).toBe('Beras Kencur');
  });

  it('harus mengembalikan string kosong jika input null atau undefined', () => {
    expect(sanitizeText(null)).toBe('');
    expect(sanitizeText(undefined)).toBe('');
  });

  it('sanitizeMultilineText harus mempertahankan baris baru sambil membersihkan tag HTML', () => {
    const raw = '  <b>Baris 1</b>  \n  <i>Baris 2</i>  ';
    expect(sanitizeMultilineText(raw)).toBe('Baris 1\nBaris 2');
  });

  it('sanitizeUrl harus mengizinkan URL http/https/uploads dan memblokir protokol berbahaya', () => {
    expect(sanitizeUrl('  https://example.com/jamu.jpg  ')).toBe('https://example.com/jamu.jpg');
    expect(sanitizeUrl('/uploads/jamu-123.png')).toBe('/uploads/jamu-123.png');
    expect(sanitizeUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeUrl('data:text/html,<script>alert(1)</script>')).toBe('');
  });
});
