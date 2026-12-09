// tests/unit/controllers/adminProductController.test.js
const adminProductController = require('../../../controllers/adminProductController');
const ProductModel = require('../../../models/productModel');
const CategoryModel = require('../../../models/categoryModel');
const { sampleCategories, sampleProducts, validNewProductPayload } = require('../../fixtures/products');

const createMockRes = () => ({
  render: vi.fn(),
  redirect: vi.fn(),
  status: vi.fn().mockReturnThis(),
  send: vi.fn()
});

describe('Unit Test - adminProductController', () => {
  beforeEach(() => {
    vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);
  });

  it('index harus memuat daftar produk dan kategori lalu merender admin/products/index', async () => {
    vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);
    const req = { query: { search: ' kunyit ', kategori_id: '1' } };
    const res = createMockRes();

    await adminProductController.index(req, res);

    expect(ProductModel.getAll).toHaveBeenCalledWith({ search: 'kunyit', kategori_id: '1' });
    expect(res.render).toHaveBeenCalledWith(
      'admin/products/index',
      expect.objectContaining({
        products: sampleProducts,
        categories: sampleCategories,
        search: 'kunyit',
        kategori_id: '1'
      })
    );
  });

  it('postCreate harus menolak jika kolom wajib tidak lengkap', async () => {
    const req = { body: { nama_produk: 'Jamu Kosong' } };
    const res = createMockRes();

    await adminProductController.postCreate(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({
        isEdit: false,
        error: expect.stringContaining('Mohon lengkapi semua kolom wajib')
      })
    );
  });

  it('postCreate harus menolak jika harga nol atau negatif', async () => {
    const req = { body: { ...validNewProductPayload, harga: '-5000' } };
    const res = createMockRes();

    await adminProductController.postCreate(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({
        error: 'Harga harus berupa angka positif (lebih dari 0).'
      })
    );
  });

  it('postCreate harus menolak jika stok negatif', async () => {
    const req = { body: { ...validNewProductPayload, stok: '-3' } };
    const res = createMockRes();

    await adminProductController.postCreate(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({
        error: 'Stok harus berupa bilangan bulat tidak negatif (0 atau lebih).'
      })
    );
  });

  it('postCreate harus menyimpan produk valid (dan menangani duplikasi slug serta file upload)', async () => {
    vi.spyOn(ProductModel, 'slugExists').mockResolvedValue(true);
    const createSpy = vi.spyOn(ProductModel, 'create').mockResolvedValue({ id: 99 });

    const req = {
      body: { ...validNewProductPayload, slug: '' },
      file: { filename: 'jamu-123.jpg' }
    };
    const res = createMockRes();

    await adminProductController.postCreate(req, res);

    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        nama_produk: 'Wedang Uwuh Imogiri',
        harga: 25000,
        stok: 15,
        foto_url: '/uploads/jamu-123.jpg',
        is_unggulan: true
      })
    );
    expect(createSpy.mock.calls[0][0].slug).toMatch(/^wedang-uwuh-imogiri-\d{4}$/);
    expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('/admin/produk?success='));
  });

  it('postEdit harus menolak jika slug sudah digunakan oleh produk lain', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(sampleProducts[0]);
    vi.spyOn(ProductModel, 'slugExists').mockResolvedValue(true);

    const req = {
      params: { id: '1' },
      body: { ...validNewProductPayload, slug: 'beras-kencur-hangat-250ml' }
    };
    const res = createMockRes();

    await adminProductController.postEdit(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({
        isEdit: true,
        error: expect.stringContaining('sudah digunakan oleh produk lain')
      })
    );
  });

  it('postEdit harus memperbarui produk valid dan redirect ke /admin/produk', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(sampleProducts[0]);
    vi.spyOn(ProductModel, 'slugExists').mockResolvedValue(false);
    const updateSpy = vi.spyOn(ProductModel, 'update').mockResolvedValue(sampleProducts[0]);

    const req = {
      params: { id: '1' },
      body: validNewProductPayload
    };
    const res = createMockRes();

    await adminProductController.postEdit(req, res);

    expect(updateSpy).toHaveBeenCalledWith('1', expect.objectContaining({ nama_produk: 'Wedang Uwuh Imogiri' }));
    expect(res.redirect).toHaveBeenCalledWith('/admin/produk?success=Data produk berhasil diperbarui!');
  });

  it('delete harus menghapus produk yang ada dan redirect sukses', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(sampleProducts[0]);
    vi.spyOn(ProductModel, 'delete').mockResolvedValue(true);

    const req = { params: { id: '1' } };
    const res = createMockRes();

    await adminProductController.delete(req, res);

    expect(ProductModel.delete).toHaveBeenCalledWith('1');
    expect(res.redirect).toHaveBeenCalledWith(expect.stringContaining('berhasil dihapus'));
  });

  it('delete harus redirect dengan error jika produk tidak ditemukan', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(null);

    const req = { params: { id: '999' } };
    const res = createMockRes();

    await adminProductController.delete(req, res);

    expect(res.redirect).toHaveBeenCalledWith('/admin/produk?error=Produk tidak ditemukan untuk dihapus.');
  });

  it('getCreate dan getEdit harus merender form produk dengan data yang sesuai', async () => {
    vi.spyOn(ProductModel, 'getById')
      .mockResolvedValueOnce(sampleProducts[0])
      .mockResolvedValueOnce(null);

    const resCreate = createMockRes();
    await adminProductController.getCreate({}, resCreate);
    expect(resCreate.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({ isEdit: false, categories: sampleCategories })
    );

    const resEdit = createMockRes();
    await adminProductController.getEdit({ params: { id: '1' } }, resEdit);
    expect(resEdit.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({ isEdit: true, product: sampleProducts[0] })
    );

    const resNotFound = createMockRes();
    await adminProductController.getEdit({ params: { id: '999' } }, resNotFound);
    expect(resNotFound.redirect).toHaveBeenCalledWith('/admin/produk?error=Produk tidak ditemukan.');
  });

  it('postEdit harus memvalidasi field wajib, harga positif, dan stok non-negatif', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(sampleProducts[0]);

    const resMissing = createMockRes();
    await adminProductController.postEdit({ params: { id: '1' }, body: { nama_produk: '' } }, resMissing);
    expect(resMissing.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({ error: expect.stringContaining('Mohon lengkapi semua kolom wajib') })
    );

    const resNegPrice = createMockRes();
    await adminProductController.postEdit(
      { params: { id: '1' }, body: { ...validNewProductPayload, harga: '0' } },
      resNegPrice
    );
    expect(resNegPrice.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({ error: 'Harga harus berupa angka positif (lebih dari 0).' })
    );

    const resNegStock = createMockRes();
    await adminProductController.postEdit(
      { params: { id: '1' }, body: { ...validNewProductPayload, stok: '-1' } },
      resNegStock
    );
    expect(resNegStock.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({ error: 'Stok harus berupa bilangan bulat tidak negatif (0 atau lebih).' })
    );
  });

  it('postCreate harus menolak harga/stok terlalu besar (mencegah overflow) dan input campur huruf', async () => {
    const resBigPrice = createMockRes();
    await adminProductController.postCreate(
      { body: { ...validNewProductPayload, harga: '99999999999' } },
      resBigPrice
    );
    expect(resBigPrice.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({
        error: 'Harga terlalu besar. Maksimal harga produk yang diizinkan adalah Rp 100.000.000.'
      })
    );

    const resMixedPrice = createMockRes();
    await adminProductController.postCreate(
      { body: { ...validNewProductPayload, harga: '14000abc' } },
      resMixedPrice
    );
    expect(resMixedPrice.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({ error: 'Harga harus berupa angka positif (lebih dari 0).' })
    );

    const resBigStock = createMockRes();
    await adminProductController.postCreate(
      { body: { ...validNewProductPayload, stok: '99999999' } },
      resBigStock
    );
    expect(resBigStock.render).toHaveBeenCalledWith(
      'admin/products/form',
      expect.objectContaining({
        error: 'Jumlah stok terlalu besar. Maksimal stok yang diizinkan adalah 100.000.'
      })
    );
  });
});
