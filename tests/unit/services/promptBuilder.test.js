// tests/unit/services/promptBuilder.test.js
const promptBuilder = require('../../../services/promptBuilder');
const { sampleProducts } = require('../../fixtures/products');

describe('Unit Test - promptBuilder service', () => {
  const kunyitAsam = sampleProducts[0];
  const jaheHabis = sampleProducts[2];

  it('harus membangun prompt platform WhatsApp dengan gaya santai dan guardrail ketat', () => {
    const { systemInstruction, userPrompt } = promptBuilder.buildCaptionPrompt({
      product: kunyitAsam,
      platform: 'whatsapp',
      gaya: 'santai',
      catatan: 'Promo akhir pekan beli 2 gratis ongkir'
    });

    expect(systemInstruction).toContain('Seduh Rimba');
    expect(systemInstruction).toContain('secara tradisional');
    expect(userPrompt).toContain('WHATSAPP BROADCAST');
    expect(userPrompt).toContain('GAYA BAHASA: SANTAI');
    expect(userPrompt).toContain('Kunyit Asam Segar 250 ml');
    expect(userPrompt).toContain('14.000');
    expect(userPrompt).toContain('Tersedia 28 porsi');
    expect(userPrompt).toContain('Promo akhir pekan beli 2 gratis ongkir');
  });

  it('harus membangun prompt platform Instagram dengan gaya formal dan arahan 5-8 hashtag', () => {
    const { userPrompt } = promptBuilder.buildCaptionPrompt({
      product: kunyitAsam,
      platform: 'instagram',
      gaya: 'formal'
    });

    expect(userPrompt).toContain('INSTAGRAM FEED');
    expect(userPrompt).toContain('5–8 hashtag relevan');
    expect(userPrompt).toContain('GAYA BAHASA: FORMAL');
    expect(userPrompt).not.toContain('CATATAN KHUSUS DARI PEMILIK');
  });

  it('harus membangun prompt platform TikTok dengan gaya promo', () => {
    const { userPrompt } = promptBuilder.buildCaptionPrompt({
      product: jaheHabis,
      platform: 'tiktok',
      gaya: 'promo'
    });

    expect(userPrompt).toContain('TIKTOK VIDEO CAPTION');
    expect(userPrompt).toContain('GAYA BAHASA: PROMO');
    expect(userPrompt).toContain('50.000');
  });

  it('harus menangani platform tidak dikenal dan stok 0 dengan fallback yang aman', () => {
    const { userPrompt } = promptBuilder.buildCaptionPrompt({
      product: jaheHabis,
      platform: 'whatsapp',
      gaya: 'santai'
    });
    expect(userPrompt).toContain('Stok terbatas');

    const { userPrompt: fallbackPrompt } = promptBuilder.buildCaptionPrompt({
      product: { ...kunyitAsam, nama_kategori: null },
      platform: 'facebook',
      gaya: 'santai'
    });
    expect(fallbackPrompt).toContain('PLATFORM UMUM');
    expect(fallbackPrompt).toContain('Kategori: Herbal');
  });
});
