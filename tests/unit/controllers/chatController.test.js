// tests/unit/controllers/chatController.test.js
const chatController = require('../../../controllers/chat.controller');
const geminiService = require('../../../services/gemini.service');

const createMockRes = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis()
});

describe('Unit Test - chatController', () => {
  it('handleChat harus mengembalikan status 200 dengan reply dari geminiService', async () => {
    vi.spyOn(geminiService, 'generateChatReply').mockResolvedValue({
      reply: 'Kunyit Asam Segar 250 ml berharga Rp 14.000.',
      isConfigured: true
    });

    const req = {
      sanitizedMessage: 'Berapa harga Kunyit Asam?',
      body: { message: 'Berapa harga Kunyit Asam?', produkSlug: ' kunyit-asam-segar-250ml ' }
    };
    const res = createMockRes();

    await chatController.handleChat(req, res);

    expect(geminiService.generateChatReply).toHaveBeenCalledWith(
      'Berapa harga Kunyit Asam?',
      'kunyit-asam-segar-250ml'
    );
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        reply: 'Kunyit Asam Segar 250 ml berharga Rp 14.000.',
        data: {
          reply: 'Kunyit Asam Segar 250 ml berharga Rp 14.000.',
          isConfigured: true
        }
      })
    );
  });

  it('handleChat harus mengembalikan status 500 dan pesan ramah saat geminiService melempar error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(geminiService, 'generateChatReply').mockRejectedValue(new Error('Gemini unreachable'));

    const req = { body: { message: 'Halo' } };
    const res = createMockRes();

    await chatController.handleChat(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Gemini unreachable',
        reply: 'Asisten sedang sibuk, coba lagi sebentar ya.'
      })
    );
  });
});
