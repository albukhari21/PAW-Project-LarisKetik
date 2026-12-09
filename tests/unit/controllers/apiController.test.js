// tests/unit/controllers/apiController.test.js
const apiController = require('../../../controllers/apiController');
const ProductModel = require('../../../models/productModel');
const { sampleProducts } = require('../../fixtures/products');

const createMockRes = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis()
});

describe('Unit Test - apiController', () => {
  it('getStatus harus mengembalikan 200 Healthy jika database dapat diakses', async () => {
    vi.spyOn(ProductModel, 'getAll').mockResolvedValue(sampleProducts);
    const res = createMockRes();

    await apiController.getStatus({}, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: true,
        data: expect.objectContaining({ status: 'Healthy / Online' })
      })
    );
  });

  it('getStatus harus mengembalikan 500 Degraded jika query database gagal', async () => {
    vi.spyOn(ProductModel, 'getAll').mockRejectedValue(new Error('DB offline'));
    const res = createMockRes();

    await apiController.getStatus({}, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        data: expect.objectContaining({ status: 'Degraded / Database Offline' })
      })
    );
  });

  it('getProdukById harus mengembalikan 404 jika produk tidak ada', async () => {
    vi.spyOn(ProductModel, 'getById').mockResolvedValue(null);
    const res = createMockRes();

    await apiController.getProdukById({ params: { id: '999' } }, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  it('createProduk harus menolak input tidak valid dengan status 400', async () => {
    const res = createMockRes();

    await apiController.createProduk({ body: { nama_produk: 'Kunyit', harga: 'bukan-angka' } }, res);

    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('deleteProduk harus mengembalikan 200 bila berhasil menghapus', async () => {
    vi.spyOn(ProductModel, 'delete').mockResolvedValue(true);
    const res = createMockRes();

    await apiController.deleteProduk({ params: { id: '1' } }, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });
});
