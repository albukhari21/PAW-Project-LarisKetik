// tests/integration/auth.test.js
const request = require('supertest');
const app = require('../../app');
const ProductModel = require('../../models/productModel');
const CategoryModel = require('../../models/categoryModel');
const { validAdmin, invalidPasswordAdmin, emptyCredentials } = require('../fixtures/users');
const { sampleProducts, sampleCategories } = require('../fixtures/products');

describe('Integration Test - Alur Autentikasi Admin (Login, Session Guard, Logout)', () => {
  beforeEach(() => {
    vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);
    vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);
  });

  it('GET /admin/login harus merender halaman form login pemilik toko (200)', async () => {
    const res = await request(app).get('/admin/login');

    expect(res.status).toBe(200);
    expect(res.text).toContain('Login Pemilik Toko');
    expect(res.text).toContain('Seduh Rimba');
  });

  it('GET /admin/produk tanpa login harus di-redirect ke /admin/login (302)', async () => {
    const res = await request(app).get('/admin/produk');

    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/admin/login');
  });

  it('POST /admin/login dengan input kosong harus tetap di halaman login dengan pesan validasi', async () => {
    const res = await request(app)
      .post('/admin/login')
      .type('form')
      .send(emptyCredentials);

    expect(res.status).toBe(200);
    expect(res.text).toContain('Username dan password wajib diisi!');
  });

  it('POST /admin/login dengan password salah harus gagal autentikasi', async () => {
    const res = await request(app)
      .post('/admin/login')
      .type('form')
      .send(invalidPasswordAdmin);

    expect(res.status).toBe(200);
    expect(res.text).toContain('Username atau password salah');
  });

  it('Alur lengkap: Login valid -> akses /admin/produk -> guest guard -> Logout -> akses ditolak lagi', async () => {
    const agent = request.agent(app);

    // 1. Login dengan kredensial valid
    const loginRes = await agent
      .post('/admin/login')
      .type('form')
      .send(validAdmin);

    expect(loginRes.status).toBe(302);
    expect(loginRes.headers.location).toBe('/admin/produk');

    // 2. Akses halaman terproteksi menggunakan cookie sesi
    const rootAdminRes = await agent.get('/admin');
    expect(rootAdminRes.status).toBe(302);
    expect(rootAdminRes.headers.location).toBe('/admin/produk');

    const produkRes = await agent.get('/admin/produk');
    expect(produkRes.status).toBe(200);
    expect(produkRes.text).toContain('Katalog Produk Jamu');
    expect(produkRes.text).toContain('Kunyit Asam Segar 250 ml');

    // 3. Jika sudah login lalu mengakses /admin/login, isGuest harus redirect ke /admin/produk
    const guestRedirectRes = await agent.get('/admin/login');
    expect(guestRedirectRes.status).toBe(302);
    expect(guestRedirectRes.headers.location).toBe('/admin/produk');

    // 4. Logout menghancurkan session
    const logoutRes = await agent.get('/admin/logout');
    expect(logoutRes.status).toBe(302);
    expect(logoutRes.headers.location).toContain('/admin/login?success=');

    // 5. Akses /admin/produk setelah logout harus kembali ditolak
    const afterLogoutRes = await agent.get('/admin/produk');
    expect(afterLogoutRes.status).toBe(302);
    expect(afterLogoutRes.headers.location).toBe('/admin/login');
  });
});
