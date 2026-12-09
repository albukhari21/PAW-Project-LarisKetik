// tests/unit/models/models.test.js
const db = require('../../../config/database');
const ProductModel = require('../../../models/productModel');
const CategoryModel = require('../../../models/categoryModel');
const CaptionLogModel = require('../../../models/captionLogModel');
const { sampleProducts, sampleCategories, sampleCaptionLogs } = require('../../fixtures/products');

describe('Unit Test - Database Models (Mocked pg.Pool)', () => {
  describe('ProductModel', () => {
    it('getAll harus menyusun parameterized query untuk search, kategori_id, status, dan is_unggulan', async () => {
      const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: sampleProducts });

      const result = await ProductModel.getAll({
        search: 'Kunyit',
        kategori_id: 1,
        status: 'aktif',
        is_unggulan: true
      });

      expect(result).toEqual(sampleProducts);
      const [sql, params] = querySpy.mock.calls[0];
      expect(sql).toContain('$1');
      expect(sql).toContain('$2');
      expect(sql).toContain('$3');
      expect(sql).toContain('$4');
      expect(params).toEqual(['%kunyit%', 1, 'aktif', true]);
    });

    it('slugExists harus mengembalikan true jika count > 0 dan mendukung excludeId', async () => {
      const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: [{ count: '1' }] });

      const exists = await ProductModel.slugExists('kunyit-asam-segar-250ml', 2);

      expect(exists).toBe(true);
      expect(querySpy).toHaveBeenCalledWith(
        'SELECT COUNT(*) FROM produk WHERE slug = $1 AND id != $2',
        ['kunyit-asam-segar-250ml', 2]
      );
    });

    it('getBySlug, getById, create, update, dan delete harus memanggil db.query dengan parameter aman', async () => {
      vi.spyOn(db, 'query')
        .mockResolvedValueOnce({ rows: [sampleProducts[0]] })
        .mockResolvedValueOnce({ rows: [sampleProducts[0]] })
        .mockResolvedValueOnce({ rows: [sampleProducts[0]] })
        .mockResolvedValueOnce({ rows: [sampleProducts[0]] })
        .mockResolvedValueOnce({ rowCount: 1 });

      expect(await ProductModel.getBySlug('kunyit-asam-segar-250ml')).toEqual(sampleProducts[0]);
      expect(await ProductModel.getById(1)).toEqual(sampleProducts[0]);
      expect(await ProductModel.create(sampleProducts[0])).toEqual(sampleProducts[0]);
      expect(await ProductModel.update(1, sampleProducts[0])).toEqual(sampleProducts[0]);
      expect(await ProductModel.delete(1)).toBe(true);
    });

    it('getActive dan getFeatured harus memanggil getAll dengan filter status aktif / unggulan', async () => {
      const querySpy = vi.spyOn(db, 'query').mockResolvedValue({ rows: sampleProducts });

      await ProductModel.getActive({ search: 'jahe' });
      expect(querySpy.mock.calls[0][1]).toEqual(['%jahe%', 'aktif']);

      await ProductModel.getFeatured();
      expect(querySpy.mock.calls[1][1]).toEqual(['aktif', true]);
    });
  });

  describe('CategoryModel', () => {
    it('getAll, getById, create, update harus bekerja sesuai query SQL', async () => {
      vi.spyOn(db, 'query')
        .mockResolvedValueOnce({ rows: sampleCategories })
        .mockResolvedValueOnce({ rows: [sampleCategories[0]] })
        .mockResolvedValueOnce({ rows: [sampleCategories[0]] })
        .mockResolvedValueOnce({ rows: [sampleCategories[0]] });

      expect(await CategoryModel.getAll()).toEqual(sampleCategories);
      expect(await CategoryModel.getById(1)).toEqual(sampleCategories[0]);
      expect(await CategoryModel.create({ nama_kategori: 'Minuman Botol', deskripsi: 'Segar' })).toEqual(
        sampleCategories[0]
      );
      expect(await CategoryModel.update(1, { nama_kategori: 'Minuman Botol', deskripsi: 'Segar' })).toEqual(
        sampleCategories[0]
      );
    });

    it('delete harus melempar error jika masih ada produk yang menggunakan kategori tersebut', async () => {
      vi.spyOn(db, 'query').mockResolvedValueOnce({ rows: [{ count: '3' }] });

      await expect(CategoryModel.delete(1)).rejects.toThrow(
        'Kategori tidak dapat dihapus karena masih digunakan oleh produk.'
      );
    });

    it('delete harus menghapus kategori jika tidak ada produk yang terkait', async () => {
      vi.spyOn(db, 'query')
        .mockResolvedValueOnce({ rows: [{ count: '0' }] })
        .mockResolvedValueOnce({ rowCount: 1 });

      expect(await CategoryModel.delete(4)).toBe(true);
    });
  });

  describe('CaptionLogModel', () => {
    it('getByProductId, getRecent, create, delete harus memanggil query dengan benar', async () => {
      vi.spyOn(db, 'query')
        .mockResolvedValueOnce({ rows: sampleCaptionLogs })
        .mockResolvedValueOnce({ rows: sampleCaptionLogs })
        .mockResolvedValueOnce({ rows: [sampleCaptionLogs[0]] })
        .mockResolvedValueOnce({ rowCount: 1 });

      expect(await CaptionLogModel.getByProductId(1)).toEqual(sampleCaptionLogs);
      expect(await CaptionLogModel.getRecent(10)).toEqual(sampleCaptionLogs);
      expect(await CaptionLogModel.create(sampleCaptionLogs[0])).toEqual(sampleCaptionLogs[0]);
      expect(await CaptionLogModel.delete(1)).toBe(true);
    });
  });
});
