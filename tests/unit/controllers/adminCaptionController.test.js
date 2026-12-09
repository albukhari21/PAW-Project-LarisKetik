// tests/unit/controllers/adminCaptionController.test.js
const adminCaptionController = require('../../../controllers/adminCaptionController');
const ProductModel = require('../../../models/productModel');
const CaptionLogModel = require('../../../models/captionLogModel');
const geminiService = require('../../../services/gemini.service');
const { sampleProducts, sampleCaptionLogs } = require('../../fixtures/products');

const createMockRes = () => ({
  render: vi.fn(),
  redirect: vi.fn(),
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
  send: vi.fn()
});

describe('Unit Test - adminCaptionController', () => {
  it('index harus memuat daftar produk dan riwayat caption terbaru', async () => {
    vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);
    vi.spyOn(CaptionLogModel, 'getRecent').mockResolvedValue(sampleCaptionLogs);

    const req = { query: {} };
    const res = createMockRes();

    await adminCaptionController.index(req, res);

    expect(CaptionLogModel.getRecent).toHaveBeenCalledWith(30);
    expect(res.render).toHaveBeenCalledWith(
      'admin/caption/index',
      expect.objectContaining({
        products: sampleProducts,
        captionLogs: sampleCaptionLogs,
        selectedProductId: null
      })
    );
  });

  it('generate harus mengembalikan 400 bila produk_id tidak diisi', async () => {
    const req = { body: { platform: 'whatsapp', gaya: 'santai' } };
    const res = createMockRes();

    await adminCaptionController.generate(req, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  it('generate harus mengembalikan 404 bila produk tidak ditemukan', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(null);
    const req = { body: { produk_id: 999, platform: 'whatsapp', gaya: 'santai' } };
    const res = createMockRes();

    await adminCaptionController.generate(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('generate harus memanggil geminiService dan mengembalikan 200 dengan caption', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(sampleProducts[0]);
    vi.spyOn(geminiService, 'generateCaption').mockResolvedValue('Promo Kunyit Asam Rp 14.000!');

    const req = {
      body: { produk_id: 1, platform: 'whatsapp', gaya: 'promo', catatan: 'Akhir pekan' }
    };
    const res = createMockRes();

    await adminCaptionController.generate(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Caption berhasil diracik oleh AI',
      caption: 'Promo Kunyit Asam Rp 14.000!'
    });
  });

  it('save harus menyimpan caption log dan merespons JSON saat Accept application/json', async () => {
    const createSpy = vi.spyOn(CaptionLogModel, 'create').mockResolvedValue(sampleCaptionLogs[0]);
    const req = {
      headers: { accept: 'application/json' },
      body: {
        produk_id: '1',
        platform: 'WhatsApp',
        gaya: 'Santai',
        isi_caption: '  Segarkan harimu dengan Seduh Rimba!  '
      }
    };
    const res = createMockRes();

    await adminCaptionController.save(req, res);

    expect(createSpy).toHaveBeenCalledWith({
      produk_id: 1,
      platform: 'whatsapp',
      gaya: 'santai',
      isi_caption: 'Segarkan harimu dengan Seduh Rimba!'
    });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  it('deleteLog harus menghapus riwayat caption dan redirect ke /admin/caption', async () => {
    vi.spyOn(CaptionLogModel, 'delete').mockResolvedValue(true);
    const req = { params: { id: '1' } };
    const res = createMockRes();

    await adminCaptionController.deleteLog(req, res);

    expect(CaptionLogModel.delete).toHaveBeenCalledWith('1');
    expect(res.redirect).toHaveBeenCalledWith('/admin/caption?success=Riwayat caption berhasil dihapus.');
  });

  it('index dengan query produk_id harus memanggil CaptionLogModel.getByProductId', async () => {
    vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);
    const byProdSpy = vi.spyOn(CaptionLogModel, 'getByProductId').mockResolvedValue([sampleCaptionLogs[0]]);

    const res = createMockRes();
    await adminCaptionController.index({ query: { produk_id: '1' } }, res);

    expect(byProdSpy).toHaveBeenCalledWith(1);
    expect(res.render).toHaveBeenCalledWith(
      'admin/caption/index',
      expect.objectContaining({ selectedProductId: 1 })
    );
  });

  it('save harus menolak data tidak lengkap baik untuk JSON maupun form redirect', async () => {
    const resJson = createMockRes();
    await adminCaptionController.save(
      { headers: { accept: 'application/json' }, body: { produk_id: '1', isi_caption: '   ' } },
      resJson
    );
    expect(resJson.status).toHaveBeenCalledWith(400);

    const resForm = createMockRes();
    await adminCaptionController.save({ headers: {}, body: {} }, resForm);
    expect(resForm.redirect).toHaveBeenCalledWith('/admin/caption?error=Data caption tidak lengkap untuk disimpan.');
  });
});
