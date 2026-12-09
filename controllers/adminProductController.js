// controllers/adminProductController.js
const ProductModel = require('../models/productModel');
const CategoryModel = require('../models/categoryModel');
const {
  sanitizeText,
  sanitizeMultilineText,
  sanitizeUrl,
  logSanitization
} = require('../utils/sanitizer');

const MAX_HARGA = 100000000; // Rp 100.000.000 (mencegah numeric field overflow DECIMAL(12,2))
const MAX_STOK = 100000;     // 100.000 unit (mencegah integer overflow)

// Helper validasi ketat untuk angka harga, stok, dan kategori_id di sisi server
const validateNumericFields = (harga, stok, kategori_id) => {
  const rawHarga = String(harga ?? '').trim();
  const numHarga = Number(rawHarga);

  if (!rawHarga || !Number.isFinite(numHarga) || numHarga <= 0) {
    return { error: 'Harga harus berupa angka positif (lebih dari 0).' };
  }
  if (numHarga > MAX_HARGA) {
    return { error: 'Harga terlalu besar. Maksimal harga produk yang diizinkan adalah Rp 100.000.000.' };
  }

  const rawStok = stok === undefined || stok === null || String(stok).trim() === ''
    ? '0'
    : String(stok).trim();
  const numStok = Number(rawStok);

  if (!/^-?\d+$/.test(rawStok) || !Number.isInteger(numStok) || numStok < 0) {
    return { error: 'Stok harus berupa bilangan bulat tidak negatif (0 atau lebih).' };
  }
  if (numStok > MAX_STOK) {
    return { error: 'Jumlah stok terlalu besar. Maksimal stok yang diizinkan adalah 100.000.' };
  }

  const rawKat = String(kategori_id ?? '').trim();
  const numKategori = Number(rawKat);
  if (!/^\d+$/.test(rawKat) || !Number.isInteger(numKategori) || numKategori <= 0) {
    return { error: 'Kategori produk tidak valid.' };
  }

  return { numHarga, numStok, numKategori };
};

// Helper untuk membuat slug otomatis dari nama produk jika kosong
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');
};

const adminProductController = {
  // GET /admin/produk (Daftar produk dengan pencarian & filter)
  index: async (req, res) => {
    try {
      const search = req.query.search ? req.query.search.trim() : '';
      const kategori_id = req.query.kategori_id || '';

      const [products, categories] = await Promise.all([
        ProductModel.getAll({ search, kategori_id }),
        CategoryModel.getAll()
      ]);

      res.render('admin/products/index', {
        pageTitle: 'Kelola Produk Jamu - Seduh Rimba',
        currentPath: '/admin/produk',
        products,
        categories,
        search,
        kategori_id,
        success: req.query.success || null,
        error: req.query.error || null
      });
    } catch (err) {
      console.error('Error admin products index:', err);
      res.status(500).send('Gagal memuat data produk: ' + err.message);
    }
  },

  // GET /admin/produk/tambah
  getCreate: async (req, res) => {
    try {
      const categories = await CategoryModel.getAll();
      res.render('admin/products/form', {
        pageTitle: 'Tambah Produk Jamu Baru - Seduh Rimba',
        currentPath: '/admin/produk',
        categories,
        product: {},
        isEdit: false,
        error: null
      });
    } catch (err) {
      res.status(500).send('Gagal memuat form tambah produk: ' + err.message);
    }
  },

  // POST /admin/produk/tambah
  postCreate: async (req, res) => {
    try {
      const categories = await CategoryModel.getAll();
      const {
        kategori_id, nama_produk, slug, deskripsi, komposisi,
        manfaat_tradisional, rasa, cara_penyajian, cara_penyimpanan,
        masa_simpan, peringatan, ukuran, harga, stok, foto_url,
        is_unggulan, status
      } = req.body;

      // 0. Sanitasi seluruh input teks sebelum validasi & penyimpanan
      const cleanNama = sanitizeText(nama_produk);
      const cleanDeskripsi = sanitizeMultilineText(deskripsi);
      const cleanKomposisi = sanitizeMultilineText(komposisi);
      const cleanManfaat = sanitizeMultilineText(manfaat_tradisional);
      const cleanRasa = sanitizeText(rasa);
      const cleanPenyajian = sanitizeMultilineText(cara_penyajian);
      const cleanPenyimpanan = sanitizeText(cara_penyimpanan);
      const cleanMasaSimpan = sanitizeText(masa_simpan);
      const cleanPeringatan = sanitizeText(peringatan);
      const cleanUkuran = sanitizeText(ukuran);

      logSanitization('nama_produk', nama_produk, cleanNama);
      logSanitization('deskripsi', deskripsi, cleanDeskripsi);

      // 1. Validasi field wajib
      if (!cleanNama || !kategori_id || !cleanDeskripsi || !cleanKomposisi || !cleanManfaat || !harga) {
        return res.render('admin/products/form', {
          pageTitle: 'Tambah Produk Jamu Baru - Seduh Rimba',
          currentPath: '/admin/produk',
          categories,
          product: req.body,
          isEdit: false,
          error: 'Mohon lengkapi semua kolom wajib (Nama, Kategori, Deskripsi, Komposisi, Manfaat Tradisional, dan Harga).'
        });
      }

      // 2. Validasi numerik ketat harga, stok, dan kategori_id
      const numCheck = validateNumericFields(harga, stok, kategori_id);
      if (numCheck.error) {
        return res.render('admin/products/form', {
          pageTitle: 'Tambah Produk Jamu Baru - Seduh Rimba',
          currentPath: '/admin/produk',
          categories,
          product: req.body,
          isEdit: false,
          error: numCheck.error
        });
      }
      const { numHarga, numStok, numKategori } = numCheck;

      // 3. Generate dan Validasi Slug
      let cleanSlug = slug ? generateSlug(sanitizeText(slug)) : generateSlug(cleanNama);
      if (await ProductModel.slugExists(cleanSlug)) {
        cleanSlug = cleanSlug + '-' + Date.now().toString().slice(-4);
      }

      // 4. Penanganan Foto (Upload Multer atau URL tersanitasi)
      let finalFotoUrl = sanitizeUrl(foto_url);
      if (req.file) {
        finalFotoUrl = '/uploads/' + req.file.filename;
      }
      if (!finalFotoUrl) {
        finalFotoUrl = 'https://asset.kompas.com/crops/X2qULvEcHpUFIYls3u0wnhoo71I=/0x48:1000x715/1200x800/data/photo/2022/09/24/632ef6a2a3ab7.jpg';
      }

      // 5. Simpan ke database
      await ProductModel.create({
        kategori_id: numKategori,
        nama_produk: cleanNama,
        slug: cleanSlug,
        deskripsi: cleanDeskripsi,
        komposisi: cleanKomposisi,
        manfaat_tradisional: cleanManfaat,
        rasa: cleanRasa || 'Segar berkhasiat',
        cara_penyajian: cleanPenyajian || 'Kocok sebelum diminum.',
        cara_penyimpanan: cleanPenyimpanan || 'Simpan di tempat sejuk.',
        masa_simpan: cleanMasaSimpan || '7 hari di kulkas',
        peringatan: cleanPeringatan || 'Aman dikonsumsi harian dalam batas wajar.',
        ukuran: cleanUkuran || 'Kemasan 250 ml',
        harga: numHarga,
        stok: numStok,
        foto_url: finalFotoUrl,
        is_unggulan: is_unggulan === 'true' || is_unggulan === true || is_unggulan === 'on',
        status: status || 'aktif'
      });

      res.redirect('/admin/produk?success=Produk berhasil ditambahkan ke katalog Seduh Rimba!');
    } catch (err) {
      console.error('Error postCreate product:', err);
      const categories = await CategoryModel.getAll();
      res.render('admin/products/form', {
        pageTitle: 'Tambah Produk Jamu Baru - Seduh Rimba',
        currentPath: '/admin/produk',
        categories,
        product: req.body,
        isEdit: false,
        error: 'Terjadi kesalahan sistem: ' + err.message
      });
    }
  },

  // GET /admin/produk/edit/:id
  getEdit: async (req, res) => {
    try {
      const [product, categories] = await Promise.all([
        ProductModel.getById(req.params.id),
        CategoryModel.getAll()
      ]);

      if (!product) {
        return res.redirect('/admin/produk?error=Produk tidak ditemukan.');
      }

      res.render('admin/products/form', {
        pageTitle: 'Ubah Data Produk - ' + product.nama_produk,
        currentPath: '/admin/produk',
        categories,
        product,
        isEdit: true,
        error: null
      });
    } catch (err) {
      res.status(500).send('Gagal memuat form edit produk: ' + err.message);
    }
  },

  // POST /admin/produk/edit/:id
  postEdit: async (req, res) => {
    try {
      const id = req.params.id;
      const categories = await CategoryModel.getAll();
      const existingProduct = await ProductModel.getById(id);

      if (!existingProduct) {
        return res.redirect('/admin/produk?error=Produk tidak ditemukan untuk diperbarui.');
      }

      const {
        kategori_id, nama_produk, slug, deskripsi, komposisi,
        manfaat_tradisional, rasa, cara_penyajian, cara_penyimpanan,
        masa_simpan, peringatan, ukuran, harga, stok, foto_url,
        is_unggulan, status
      } = req.body;

      // 0. Sanitasi seluruh input teks sebelum validasi & pembaruan
      const cleanNama = sanitizeText(nama_produk);
      const cleanDeskripsi = sanitizeMultilineText(deskripsi);
      const cleanKomposisi = sanitizeMultilineText(komposisi);
      const cleanManfaat = sanitizeMultilineText(manfaat_tradisional);
      const cleanRasa = sanitizeText(rasa);
      const cleanPenyajian = sanitizeMultilineText(cara_penyajian);
      const cleanPenyimpanan = sanitizeText(cara_penyimpanan);
      const cleanMasaSimpan = sanitizeText(masa_simpan);
      const cleanPeringatan = sanitizeText(peringatan);
      const cleanUkuran = sanitizeText(ukuran);

      logSanitization('nama_produk', nama_produk, cleanNama);
      logSanitization('deskripsi', deskripsi, cleanDeskripsi);

      // 1. Validasi field wajib
      if (!cleanNama || !kategori_id || !cleanDeskripsi || !cleanKomposisi || !cleanManfaat || !harga) {
        return res.render('admin/products/form', {
          pageTitle: 'Ubah Data Produk - ' + existingProduct.nama_produk,
          currentPath: '/admin/produk',
          categories,
          product: { ...req.body, id },
          isEdit: true,
          error: 'Mohon lengkapi semua kolom wajib (Nama, Kategori, Deskripsi, Komposisi, Manfaat Tradisional, dan Harga).'
        });
      }

      // 2. Validasi numerik ketat harga, stok, dan kategori_id
      const numCheck = validateNumericFields(harga, stok, kategori_id);
      if (numCheck.error) {
        return res.render('admin/products/form', {
          pageTitle: 'Ubah Data Produk - ' + existingProduct.nama_produk,
          currentPath: '/admin/produk',
          categories,
          product: { ...req.body, id },
          isEdit: true,
          error: numCheck.error
        });
      }
      const { numHarga, numStok, numKategori } = numCheck;

      // 3. Validasi Slug Unik
      const cleanSlug = slug ? generateSlug(sanitizeText(slug)) : generateSlug(cleanNama);
      if (await ProductModel.slugExists(cleanSlug, id)) {
        return res.render('admin/products/form', {
          pageTitle: 'Ubah Data Produk - ' + existingProduct.nama_produk,
          currentPath: '/admin/produk',
          categories,
          product: { ...req.body, id },
          isEdit: true,
          error: `Slug URL "${cleanSlug}" sudah digunakan oleh produk lain. Silakan ubah slug.`
        });
      }

      // 4. Penanganan Foto
      let finalFotoUrl = existingProduct.foto_url;
      const cleanFotoUrl = sanitizeUrl(foto_url);
      if (cleanFotoUrl) {
        finalFotoUrl = cleanFotoUrl;
      }
      if (req.file) {
        finalFotoUrl = '/uploads/' + req.file.filename;
      }

      // 5. Update ke database
      await ProductModel.update(id, {
        kategori_id: numKategori,
        nama_produk: cleanNama,
        slug: cleanSlug,
        deskripsi: cleanDeskripsi,
        komposisi: cleanKomposisi,
        manfaat_tradisional: cleanManfaat,
        rasa: cleanRasa || existingProduct.rasa,
        cara_penyajian: cleanPenyajian || existingProduct.cara_penyajian,
        cara_penyimpanan: cleanPenyimpanan || existingProduct.cara_penyimpanan,
        masa_simpan: cleanMasaSimpan || existingProduct.masa_simpan,
        peringatan: cleanPeringatan || existingProduct.peringatan,
        ukuran: cleanUkuran || existingProduct.ukuran,
        harga: numHarga,
        stok: numStok,
        foto_url: finalFotoUrl,
        is_unggulan: is_unggulan === 'true' || is_unggulan === true || is_unggulan === 'on',
        status: status || 'aktif'
      });

      res.redirect('/admin/produk?success=Data produk berhasil diperbarui!');
    } catch (err) {
      console.error('Error postEdit product:', err);
      const categories = await CategoryModel.getAll();
      res.render('admin/products/form', {
        pageTitle: 'Ubah Data Produk',
        currentPath: '/admin/produk',
        categories,
        product: { ...req.body, id: req.params.id },
        isEdit: true,
        error: 'Terjadi kesalahan sistem: ' + err.message
      });
    }
  },

  // POST /admin/produk/hapus/:id
  delete: async (req, res) => {
    try {
      const id = req.params.id;
      const product = await ProductModel.getById(id);
      if (!product) {
        return res.redirect('/admin/produk?error=Produk tidak ditemukan untuk dihapus.');
      }

      await ProductModel.delete(id);
      res.redirect(`/admin/produk?success=Produk "${product.nama_produk}" berhasil dihapus dari database.`);
    } catch (err) {
      console.error('Error delete product:', err);
      res.redirect('/admin/produk?error=Gagal menghapus produk: ' + err.message);
    }
  }
};

module.exports = adminProductController;
