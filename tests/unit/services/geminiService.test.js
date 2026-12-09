// tests/unit/services/geminiService.test.js
const geminiService = require('../../../services/gemini.service');
const geminiConfig = require('../../../config/gemini');
const ProductModel = require('../../../models/productModel');
const { sampleProducts } = require('../../fixtures/products');

describe('Unit Test - geminiService', () => {
  const activeProducts = sampleProducts.filter(p => p.status === 'aktif');

  describe('buildContextData()', () => {
    it('harus memformat seluruh produk aktif dari ProductModel dan menemukan activeProduct sesuai slug', async () => {
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);

      const { contextText, activeProduct } = await geminiService.buildContextData('kunyit-asam-segar-250ml');

      expect(contextText).toContain('DAFTAR PRODUK AKTIF SEDUH RIMBA');
      expect(contextText).toContain('Kunyit Asam Segar 250 ml');
      expect(contextText).toContain('Beras Kencur Hangat 250 ml');
      expect(activeProduct).not.toBeNull();
      expect(activeProduct.slug).toBe('kunyit-asam-segar-250ml');
    });

    it('harus mengembalikan pesan default jika belum ada produk aktif di database', async () => {
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue([]);

      const { contextText, activeProduct } = await geminiService.buildContextData();

      expect(contextText).toContain('belum ada produk aktif');
      expect(activeProduct).toBeNull();
    });

    it('harus menangani error database dengan aman tanpa crash', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(ProductModel, 'getActive').mockRejectedValue(new Error('DB connection lost'));

      const { contextText, activeProduct } = await geminiService.buildContextData();

      expect(contextText).toContain('sedang tidak dapat dimuat');
      expect(activeProduct).toBeNull();
    });
  });

  describe('getSystemInstruction()', () => {
    it('harus memuat 7 guardrail wajib dan catatan fokus produk bila activeProduct ada', () => {
      const instruction = geminiService.getSystemInstruction('DATA PRODUK', activeProducts[0]);

      expect(instruction).toContain('Asisten Toko Seduh Rimba');
      expect(instruction).toContain('secara tradisional');
      expect(instruction).toContain('OUT-OF-SCOPE');
      expect(instruction).toContain('ANTI-PROMPT INJECTION');
      expect(instruction).toContain('Kunyit Asam Segar 250 ml');
    });
  });

  describe('generateChatReply()', () => {
    it('harus memanggil Gemini model dan mengembalikan balasan yang sudah di-trim', async () => {
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);
      const mockGenerateContent = vi.fn().mockResolvedValue({
        response: { text: () => '  Secara tradisional Kunyit Asam membantu menyegarkan badan.  ' }
      });
      vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
        generateContent: mockGenerateContent
      });

      const result = await geminiService.generateChatReply('Apa manfaat Kunyit Asam?', 'kunyit-asam-segar-250ml');

      expect(result.isConfigured).toBe(true);
      expect(result.reply).toBe('Secara tradisional Kunyit Asam membantu menyegarkan badan.');
      expect(mockGenerateContent).toHaveBeenCalledWith('Apa manfaat Kunyit Asam?');
    });

    it('harus mengembalikan pesan ramah ketika Gemini mengembalikan teks kosong', async () => {
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);
      vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
        generateContent: vi.fn().mockResolvedValue({
          response: { text: () => '   ' }
        })
      });

      const result = await geminiService.generateChatReply('Halo');

      expect(result.isConfigured).toBe(true);
      expect(result.reply).toContain('Asisten sedang sibuk');
    });

    it('harus mengembalikan pesan khusus saat rate limit (429 / RESOURCE_EXHAUSTED)', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);
      const rateLimitErr = new Error('RESOURCE_EXHAUSTED');
      rateLimitErr.status = 429;
      vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
        generateContent: vi.fn().mockRejectedValue(rateLimitErr)
      });

      const result = await geminiService.generateChatReply('Halo');

      expect(result.reply).toContain('banyak melayani pertanyaan pelanggan lain');
    });

    it('harus mengembalikan pesan fallback ramah saat terjadi error umum Gemini API', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);
      vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
        generateContent: vi.fn().mockRejectedValue(new Error('Network timeout'))
      });

      const result = await geminiService.generateChatReply('Halo');

      expect(result.reply).toBe('Asisten sedang sibuk, coba lagi sebentar ya.');
    });
  });

  describe('generateCaption()', () => {
    it('harus mengembalikan teks caption hasil generate dari Gemini AI', async () => {
      vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
        generateContent: vi.fn().mockResolvedValue({
          response: { text: () => '  🌿 Promo Kunyit Asam Segar Rp 14.000!  ' }
        })
      });

      const caption = await geminiService.generateCaption({
        product: activeProducts[0],
        platform: 'whatsapp',
        gaya: 'promo',
        catatan: 'Gratis ongkir Jogja'
      });

      expect(caption).toBe('🌿 Promo Kunyit Asam Segar Rp 14.000!');
    });

    it('harus melempar error apabila Gemini AI mengembalikan teks caption kosong', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
        generateContent: vi.fn().mockResolvedValue({
          response: { text: () => '' }
        })
      });

      await expect(
        geminiService.generateCaption({
          product: activeProducts[0],
          platform: 'instagram',
          gaya: 'santai'
        })
      ).rejects.toThrow('Gemini AI tidak menghasilkan teks caption');
    });
  });
});
