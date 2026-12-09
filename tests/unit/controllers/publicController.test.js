// tests/unit/controllers/publicController.test.js
const publicController = require('../../../controllers/publicController');
const ProductModel = require('../../../models/productModel');
const CategoryModel = require('../../../models/categoryModel');
const { sampleProducts, sampleCategories } = require('../../fixtures/products');

const createMockRes = () => ({
  render: vi.fn(),
  status: vi.fn().mockReturnThis(),
  send: vi.fn()
});

describe('Unit Test - publicController', () => {
  const activeProducts = sampleProducts.filter(p => p.status === 'aktif');

  it('getHome harus merender public/home dengan produk unggulan, kategori, dan heroProduct', async () => {
    vi.spyOn(ProductModel, 'getFeatured').mockResolvedValue(activeProducts);
    vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);
    vi.spyOn(ProductModel, 'getBySlug').mockResolvedValue(activeProducts[0]);

    const req = {};
    const res = createMockRes();

    await publicController.getHome(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'public/home',
      expect.objectContaining({
        currentPath: '/',
        featuredProducts: activeProducts,
        categories: sampleCategories,
        heroProduct: activeProducts[0]
      })
    );
  });

  it('getCatalog harus memanggil ProductModel.getActive dengan filter search dan kategori', async () => {
    const activeSpy = vi.spyOn(ProductModel, 'getActive').mockResolvedValue([activeProducts[0]]);
    vi.spyOn(CategoryModel, 'getAll').mockResolvedValue(sampleCategories);

    const req = { query: { search: ' kunyit ', kategori: ' 1 ' } };
    const res = createMockRes();

    await publicController.getCatalog(req, res);

    expect(activeSpy).toHaveBeenCalledWith({ search: 'kunyit', kategori_id: '1' });
    expect(res.render).toHaveBeenCalledWith(
      'public/catalog',
      expect.objectContaining({
        products: [activeProducts[0]],
        search: 'kunyit',
        kategori_id: '1'
      })
    );
  });

  it('getProductDetail harus merender public/detail lengkap dengan whatsappUrl otomatis untuk produk aktif', async () => {
    vi.spyOn(ProductModel, 'getBySlug').mockResolvedValue(activeProducts[0]);
    vi.spyOn(ProductModel, 'getActive').mockResolvedValue(activeProducts);

    const req = { params: { slug: 'kunyit-asam-segar-250ml' } };
    const res = createMockRes();

    await publicController.getProductDetail(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'public/detail',
      expect.objectContaining({
        product: activeProducts[0],
        relatedProducts: [activeProducts[1]],
        whatsappUrl: expect.stringContaining('https://wa.me/')
      })
    );
  });

  it('getProductDetail harus mengembalikan 404 jika produk tidak ditemukan atau status nonaktif', async () => {
    vi.spyOn(ProductModel, 'getBySlug').mockResolvedValue(sampleProducts[2]); // status: 'nonaktif'

    const req = { params: { slug: 'wedang-jahe-merah-sachet-10' } };
    const res = createMockRes();

    await publicController.getProductDetail(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.render).toHaveBeenCalledWith(
      'public/notFound',
      expect.objectContaining({
        pageTitle: 'Produk Tidak Ditemukan - Seduh Rimba'
      })
    );
  });

  it('getAbout harus merender public/about', () => {
    const req = {};
    const res = createMockRes();

    publicController.getAbout(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'public/about',
      expect.objectContaining({ currentPath: '/tentang' })
    );
  });
});
