// tests/integration/chat.test.js
const request = require('supertest');
const app = require('../../app');
const ProductModel = require('../../models/productModel');
const geminiConfig = require('../../config/gemini');
const { sampleProducts } = require('../fixtures/products');

describe('Integration Test - Alur Fitur Chatbot AI (POST /api/chat)', () => {
  const activeProducts = sampleProducts.filter(p => p.status === 'aktif');

  it('POST /api/chat harus mengintegrasikan route -> rateLimit -> validasi -> controller -> geminiService -> response JSON', async () => {
    vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);
    const mockGenerateContent = vi.fn().mockResolvedValue({
      response: {
        text: () =>
          'Secara tradisional, Kunyit Asam Segar 250 ml (Rp 14.000) membantu menyegarkan tubuh dan meredakan pegal linu.'
      }
    });
    const modelSpy = vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: mockGenerateContent
    });

    const res = await request(app)
      .post('/api/chat')
      .send({
        message: 'Apa manfaat Kunyit Asam Segar?',
        produkSlug: 'kunyit-asam-segar-250ml'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reply).toContain('Secara tradisional');
    expect(res.body.reply).toContain('Kunyit Asam Segar 250 ml');
    expect(modelSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        systemInstruction: expect.stringContaining('Kunyit Asam Segar 250 ml')
      })
    );
  });

  it('POST /api/chat harus menolak pesan kosong dengan status 400 sebelum memanggil Gemini', async () => {
    const modelSpy = vi.spyOn(geminiConfig.genAI, 'getGenerativeModel');

    const res = await request(app)
      .post('/api/chat')
      .send({ message: '   ' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Pesan tidak boleh kosong');
    expect(modelSpy).not.toHaveBeenCalled();
  });

  it('POST /api/chat harus menolak pesan lebih dari 500 karakter dengan status 400', async () => {
    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'X'.repeat(505) });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toBe('Pesan terlalu panjang, maksimal 500 karakter');
  });

  it('POST /api/chat harus mengembalikan pesan ramah ketika Gemini API mengalami gangguan', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);
    vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockRejectedValue(new Error('503 Service Unavailable'))
    });

    const res = await request(app)
      .post('/api/chat')
      .send({ message: 'Rekomendasi jamu untuk masuk angin?' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reply).toBe('Asisten sedang sibuk, coba lagi sebentar ya.');
  });
});
