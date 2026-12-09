// tests/unit/controllers/adminCategoryController.test.js
const adminCategoryController = require('../../../controllers/adminCategoryController');
const CategoryModel = require('../../../models/categoryModel');
const db = require('../../../config/database');
const { sampleCategories } = require('../../fixtures/products');

const createMockRes = () => ({
  render: vi.fn(),
  redirect: vi.fn(),
  status: vi.fn().mockReturnThis(),
  send: vi.fn()
});

describe('Unit Test - adminCategoryController', () => {
  it('index harus mengambil kategori beserta jumlah produk dan merender admin/categories/index', async () => {
    vi.spyOn(db, 'query').mockResolvedValue({ rows: sampleCategories });
    const req = { query: {} };
    const res = createMockRes();

    await adminCategoryController.index(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'admin/categories/index',
      expect.objectContaining({
        categories: sampleCategories,
        currentPath: '/admin/kategori'
      })
    );
  });

  it('postCreate harus menolak jika nama_kategori kosong', async () => {
    const req = { body: { nama_kategori: '   ' } };
    const res = createMockRes();

    await adminCategoryController.postCreate(req, res);

    expect(res.redirect).toHaveBeenCalledWith('/admin/kategori?error=Nama kategori wajib diisi!');
  });

  it('postCreate harus menyimpan kategori baru dan redirect sukses', async () => {
    const createSpy = vi.spyOn(CategoryModel, 'create').mockResolvedValue({ id: 5 });
    const req = { body: { nama_kategori: 'Jamu Anak', deskripsi: 'Ramuan lembut untuk anak' } };
    const res = createMockRes();

    await adminCategoryController.postCreate(req, res);

    expect(createSpy).toHaveBeenCalledWith({
      nama_kategori: 'Jamu Anak',
      deskripsi: 'Ramuan lembut untuk anak'
    });
    expect(res.redirect).toHaveBeenCalledWith('/admin/kategori?success=Kategori baru berhasil ditambahkan!');
  });

  it('postEdit harus memperbarui kategori dan redirect sukses', async () => {
    const updateSpy = vi.spyOn(CategoryModel, 'update').mockResolvedValue({ id: 1 });
    const req = { params: { id: '1' }, body: { nama_kategori: 'Botol Kaca', deskripsi: 'Segar' } };
    const res = createMockRes();

    await adminCategoryController.postEdit(req, res);

    expect(updateSpy).toHaveBeenCalledWith('1', { nama_kategori: 'Botol Kaca', deskripsi: 'Segar' });
    expect(res.redirect).toHaveBeenCalledWith('/admin/kategori?success=Data kategori berhasil diperbarui!');
  });

  it('delete harus menangkap error bila kategori masih dipakai oleh produk', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(CategoryModel, 'delete').mockRejectedValue(
      new Error('Kategori tidak dapat dihapus karena masih digunakan oleh produk.')
    );
    const req = { params: { id: '1' } };
    const res = createMockRes();

    await adminCategoryController.delete(req, res);

    expect(res.redirect).toHaveBeenCalledWith(
      expect.stringContaining('/admin/kategori?error=Kategori%20tidak%20dapat%20dihapus')
    );
  });

  it('postCreate harus mensanitasi spasi berlebih dan tag HTML sebelum menyimpan ke database', async () => {
    const createSpy = vi.spyOn(CategoryModel, 'create').mockResolvedValue({ id: 6 });

    const req1 = { body: { nama_kategori: '   Rizki Ramadan   ', deskripsi: '  <b>tes</b>  ' } };
    const res1 = createMockRes();
    await adminCategoryController.postCreate(req1, res1);

    expect(createSpy).toHaveBeenCalledWith({
      nama_kategori: 'Rizki Ramadan',
      deskripsi: 'tes'
    });
    expect(res1.redirect).toHaveBeenCalledWith('/admin/kategori?success=Kategori baru berhasil ditambahkan!');
  });
});
