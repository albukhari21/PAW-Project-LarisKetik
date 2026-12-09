// tests/integration/products.test.js
const request = require('supertest');
const app = require('../../app');
const db = require('../../config/database');
const ProductModel = require('../../models/productModel');
const CategoryModel = require('../../models/categoryModel');
const { validAdmin } = require('../fixtures/users');
const { sampleProducts, sampleCategories, validNewProductPayload } = require('../fixtures/products');

describe('Integration Test - Halaman Publik, REST API Produk, dan Admin CRUD', () => {
  const activeProducts = sampleProducts.filter(p => p.status === 'aktif');

  describe('Halaman Publik Seduh Rimba', () => {
    it('GET / harus merender Beranda dengan produk unggulan dan hero product dari database', async () => {
      vi.spyOn(ProductModel, 'getFeatured').mockResolvedValue(activeProducts);
      vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);
      vi.spyOn(ProductModel, 'getBySlug').mockResolvedValue(activeProducts[0]);

      const res = await request(app).get('/');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Seduh Rimba');
      expect(res.text).toContain('Kunyit Asam Segar 250 ml');
    });

    it('GET /katalog dengan query search dan kategori harus menampilkan produk aktif yang sesuai', async () => {
      const activeSpy = vi.spyOn(ProductModel, 'getActive').mockResolvedValue([activeProducts[0]]);
      vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);

      const res = await request(app).get('/katalog?search=Kunyit&kategori=1');

      expect(res.status).toBe(200);
      expect(activeSpy).toHaveBeenCalledWith({ search: 'Kunyit', kategori_id: '1' });
      expect(res.text).toContain('Kunyit Asam Segar 250 ml');
    });

    it('GET /produk/:slug harus merender detail jamu lengkap dengan tautan wa.me', async () => {
      vi.spyOn(ProductModel, 'getBySlug').mockResolvedValue(activeProducts[0]);
      vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);

      const res = await request(app).get('/produk/kunyit-asam-segar-250ml');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Khasiat & Manfaat Tradisional');
      expect(res.text).toContain('https://wa.me/');
    });

    it('GET /produk/:slug yang tidak ada harus merender halaman 404', async () => {
      vi.spyOn(ProductModel, 'getBySlug').mockResolvedValue(null);

      const res = await request(app).get('/produk/jamu-tidak-ada');

      expect(res.status).toBe(404);
      expect(res.text).toContain('Racikan Jamu Tidak Ditemukan');
    });

    it('GET /tentang harus merender profil UMKM Seduh Rimba (200)', async () => {
      const res = await request(app).get('/tentang');

      expect(res.status).toBe(200);
      expect(res.text).toContain('Bu Wati');
    });
  });

  describe('REST API Produk (/api/*)', () => {
    it('GET /api/status harus mengembalikan status Healthy (200)', async () => {
      vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);

      const res = await request(app).get('/api/status');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('Healthy / Online');
    });

    it('GET /api/produk harus mengembalikan daftar seluruh produk (200)', async () => {
      vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);

      const res = await request(app).get('/api/produk');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(sampleProducts.length);
    });

    it('GET /api/produk/:id harus mengembalikan detail produk (200) atau 404 jika tidak ditemukan', async () => {
      vi.spyOn(ProductModel, 'getById')
        .mockResolvedValueOnce(sampleProducts[0])
        .mockResolvedValueOnce(null);

      const foundRes = await request(app).get('/api/produk/1');
      expect(foundRes.status).toBe(200);
      expect(foundRes.body.data.nama_produk).toBe('Kunyit Asam Segar 250 ml');

      const notFoundRes = await request(app).get('/api/produk/999');
      expect(notFoundRes.status).toBe(404);
      expect(notFoundRes.body.success).toBe(false);
    });

    it('POST /api/produk harus memvalidasi input dan menyimpan produk valid (201)', async () => {
      vi.spyOn(ProductModel, 'create').mockResolvedValue({ id: 10, nama_produk: 'Temulawak Baru', harga: 35000 });

      const invalidRes = await request(app).post('/api/produk').send({ nama_produk: 'Tanpa Pemilik' });
      expect(invalidRes.status).toBe(400);
      expect(invalidRes.body.success).toBe(false);

      const validRes = await request(app)
        .post('/api/produk')
        .send({ nama_produk: 'Temulawak Baru', pemilik: 'Bu Wati', harga: 35000 });
      expect(validRes.status).toBe(201);
      expect(validRes.body.success).toBe(true);
      expect(validRes.body.data.id).toBe(10);
    });

    it('PUT /api/produk/:id dan DELETE /api/produk/:id harus bekerja sesuai kontrak API', async () => {
      vi.spyOn(ProductModel, 'update').mockResolvedValue({ id: 1, nama_produk: 'Kunyit Asam Updated', harga: 15000 });
      vi.spyOn(ProductModel, 'delete').mockResolvedValue(true);

      const putRes = await request(app)
        .put('/api/produk/1')
        .send({ nama_produk: 'Kunyit Asam Updated', pemilik: 'Bu Wati', harga: 15000 });
      expect(putRes.status).toBe(200);
      expect(putRes.body.success).toBe(true);

      const delRes = await request(app).delete('/api/produk/1');
      expect(delRes.status).toBe(200);
      expect(delRes.body.success).toBe(true);
    });

    it('Endpoint API tidak dikenal harus mengembalikan 404 JSON', async () => {
      const res = await request(app).get('/api/endpoint-tidak-ada');

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('tidak ditemukan');
    });
  });

  describe('Panel Admin CRUD Produk & Kategori (Terautentikasi)', () => {
    it('Admin login -> tambah produk -> kelola kategori -> hapus produk berjalan end-to-end', async () => {
      vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);
      vi.spyOn(ProductModel, 'slugExists').mockResolvedValue(false);
      vi.spyOn(ProductModel, 'create').mockResolvedValue({ id: 11, ...validNewProductPayload });
      vi.spyOn(ProductModel, 'getById').mockResolvedValue({ id: 11, nama_produk: 'Wedang Uwuh Imogiri' });
      vi.spyOn(ProductModel, 'delete').mockResolvedValue(true);
      vi.spyOn(db, 'query').mockResolvedValue({ rows: sampleCategories });
      vi.spyOn(CategoryModel, 'create').mockResolvedValue({ id: 5, nama_kategori: 'Jamu Anak' });

      const agent = request.agent(app);
      await agent.post('/admin/login').type('form').send(validAdmin);

      // 1. Tambah produk baru
      const createProdRes = await agent
        .post('/admin/produk/tambah')
        .type('form')
        .send(validNewProductPayload);
      expect(createProdRes.status).toBe(302);
      expect(createProdRes.headers.location).toContain('/admin/produk?success=');

      // 2. Halaman daftar kategori
      const catPageRes = await agent.get('/admin/kategori');
      expect(catPageRes.status).toBe(200);
      expect(catPageRes.text).toContain('Kategori Produk Jamu');

      // 3. Tambah kategori baru
      const createCatRes = await agent
        .post('/admin/kategori/tambah')
        .type('form')
        .send({ nama_kategori: 'Jamu Anak', deskripsi: 'Ramuan lembut' });
      expect(createCatRes.status).toBe(302);
      expect(createCatRes.headers.location).toContain('/admin/kategori?success=');

      // 4. Hapus produk
      const delProdRes = await agent.post('/admin/produk/hapus/11');
      expect(delProdRes.status).toBe(302);
      expect(delProdRes.headers.location).toContain('berhasil%20dihapus');
    });
  });
});
