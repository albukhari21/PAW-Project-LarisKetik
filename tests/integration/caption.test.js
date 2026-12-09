// tests/integration/caption.test.js
const request = require('supertest');
const app = require('../../app');
const ProductModel = require('../../models/productModel');
const CaptionLogModel = require('../../models/captionLogModel');
const geminiConfig = require('../../config/gemini');
const { validAdmin } = require('../fixtures/users');
const { sampleProducts, sampleCaptionLogs } = require('../fixtures/products');

describe('Integration Test - Alur Generator Caption Promosi AI Admin (/admin/caption)', () => {
  it('Akses /admin/caption dan /admin/caption/generate tanpa login harus di-redirect ke /admin/login', async () => {
    const getRes = await request(app).get('/admin/caption');
    expect(getRes.status).toBe(302);
    expect(getRes.headers.location).toBe('/admin/login');

    const postRes = await request(app).post('/admin/caption/generate').send({ produk_id: 1 });
    expect(postRes.status).toBe(302);
    expect(postRes.headers.location).toBe('/admin/login');
  });

  it('Alur lengkap: Login -> halaman caption -> generate caption AI -> simpan riwayat -> hapus riwayat', async () => {
    vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(sampleProducts[0]);
    vi.spyOn(CaptionLogModel, 'getRecent').mockResolvedValue(sampleCaptionLogs);
    vi.spyOn(CaptionLogModel, 'create').mockResolvedValue(sampleCaptionLogs[0]);
    vi.spyOn(CaptionLogModel, 'delete').mockResolvedValue(true);

    vi.spyOn(geminiConfig.genAI, 'getGenerativeModel').mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: {
          text: () =>
            '🌿 Segarkan harimu dengan Kunyit Asam Segar 250 ml (Rp 14.000)! #SeduhRimba #JamuTradisional #HerbalAlami #MinumanSehat #UMKMJogja'
        }
      })
    });

    const agent = request.agent(app);
    await agent.post('/admin/login').type('form').send(validAdmin);

    // 1. Buka halaman generator caption
    const pageRes = await agent.get('/admin/caption');
    expect(pageRes.status).toBe(200);
    expect(pageRes.text).toContain('Generator Caption Promosi AI');

    // 2. Generate caption dengan data tidak lengkap (400)
    const invalidGenRes = await agent.post('/admin/caption/generate').send({ platform: 'instagram' });
    expect(invalidGenRes.status).toBe(400);
    expect(invalidGenRes.body.success).toBe(false);

    // 3. Generate caption valid untuk Instagram
    const genRes = await agent.post('/admin/caption/generate').send({
      produk_id: 1,
      platform: 'instagram',
      gaya: 'santai',
      catatan: 'Promo akhir pekan'
    });
    expect(genRes.status).toBe(200);
    expect(genRes.body.success).toBe(true);
    expect(genRes.body.caption).toContain('Kunyit Asam Segar 250 ml');
    expect(genRes.body.caption).toContain('#SeduhRimba');

    // 4. Simpan caption ke riwayat (JSON)
    const saveRes = await agent
      .post('/admin/caption/simpan')
      .set('Accept', 'application/json')
      .send({
        produk_id: 1,
        platform: 'instagram',
        gaya: 'santai',
        isi_caption: genRes.body.caption
      });
    expect(saveRes.status).toBe(200);
    expect(saveRes.body.success).toBe(true);

    // 5. Hapus riwayat caption
    const delRes = await agent.post('/admin/caption/hapus/1');
    expect(delRes.status).toBe(302);
    expect(delRes.headers.location).toContain('/admin/caption?success=');
  });
});
