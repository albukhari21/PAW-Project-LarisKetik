// tests/fixtures/products.js
// Data fixture kategori, produk jamu, dan riwayat caption Seduh Rimba

const sampleCategories = [
  {
    id: 1,
    nama_kategori: 'Minuman Botol',
    deskripsi: 'Jamu segar siap minum dalam botol higienis',
    total_produk: '2'
  },
  {
    id: 2,
    nama_kategori: 'Sachet / Seduh',
    deskripsi: 'Racikan rempah praktis tinggal seduh air panas',
    total_produk: '1'
  },
  {
    id: 3,
    nama_kategori: 'Serbuk',
    deskripsi: 'Serbuk rimpang murni tanpa bahan pengawet',
    total_produk: '1'
  }
];

const sampleProducts = [
  {
    id: 1,
    kategori_id: 1,
    nama_kategori: 'Minuman Botol',
    nama_produk: 'Kunyit Asam Segar 250 ml',
    slug: 'kunyit-asam-segar-250ml',
    deskripsi: 'Minuman sari kunyit asam segar warisan resep keluarga Bu Wati.',
    komposisi: 'Rimpang kunyit segar, asam jawa matang pohon, gula aren murni, air mineral.',
    manfaat_tradisional: 'Secara tradisional membantu menyegarkan tubuh dan meredakan pegal linu.',
    rasa: 'Asam manis menyegarkan dengan aroma kunyit asli.',
    cara_penyajian: 'Kocok perlahan sebelum diminum. Nikmat disajikan dingin.',
    cara_penyimpanan: 'Simpan dalam lemari pendingin suhu 2-6 derajat C.',
    masa_simpan: '7 hari di kulkas',
    peringatan: 'Tidak dianjurkan untuk ibu hamil trimester pertama tanpa konsultasi tenaga kesehatan.',
    ukuran: 'Botol 250 ml',
    harga: 14000,
    stok: 28,
    foto_url: 'https://example.com/kunyit-asam.jpg',
    is_unggulan: true,
    status: 'aktif'
  },
  {
    id: 2,
    kategori_id: 1,
    nama_kategori: 'Minuman Botol',
    nama_produk: 'Beras Kencur Hangat 250 ml',
    slug: 'beras-kencur-hangat-250ml',
    deskripsi: 'Beras sangrai dan kencur segar beraroma hangat menenangkan.',
    komposisi: 'Beras organik, rimpang kencur segar, jahe, gula aren.',
    manfaat_tradisional: 'Secara tradisional membantu menghangatkan badan dan menjaga stamina.',
    rasa: 'Manis lembut dengan sensasi hangat kencur.',
    cara_penyajian: 'Dapat diminum dingin atau dihangatkan terlebih dahulu.',
    cara_penyimpanan: 'Simpan di lemari pendingin.',
    masa_simpan: '7 hari di kulkas',
    peringatan: 'Aman dikonsumsi harian dalam batas wajar.',
    ukuran: 'Botol 250 ml',
    harga: 14000,
    stok: 32,
    foto_url: 'https://example.com/beras-kencur.jpg',
    is_unggulan: true,
    status: 'aktif'
  },
  {
    id: 3,
    kategori_id: 2,
    nama_kategori: 'Sachet / Seduh',
    nama_produk: 'Wedang Jahe Merah Sachet (Isi 10)',
    slug: 'wedang-jahe-merah-sachet-10',
    deskripsi: 'Jahe merah pilihan dipadu rempah Nusantara dalam kemasan sachet.',
    komposisi: 'Jahe merah kering, serai, kayu manis, gula kelapa.',
    manfaat_tradisional: 'Secara tradisional membantu menghangatkan tenggorokan dan badan.',
    rasa: 'Pedas hangat manis legit.',
    cara_penyajian: 'Seduh 1 sachet dengan 200 ml air panas.',
    cara_penyimpanan: 'Simpan di tempat kering dan sejuk.',
    masa_simpan: '6 bulan',
    peringatan: 'Hati-hati bagi penderita maag sensitif, konsumsi setelah makan.',
    ukuran: 'Kotak isi 10 sachet',
    harga: 50000,
    stok: 0,
    foto_url: 'https://example.com/jahe-merah.jpg',
    is_unggulan: false,
    status: 'nonaktif'
  }
];

const validNewProductPayload = {
  kategori_id: '2',
  nama_produk: 'Wedang Uwuh Imogiri',
  slug: 'wedang-uwuh-imogiri',
  deskripsi: 'Minuman rempah secang khas Imogiri yang hangat.',
  komposisi: 'Secang, jahe, cengkeh, kayu manis, gula batu.',
  manfaat_tradisional: 'Secara tradisional membantu menghangatkan tubuh dan meredakan masuk angin.',
  rasa: 'Hangat manis berempah',
  cara_penyajian: 'Seduh dengan air mendidih 200 ml.',
  cara_penyimpanan: 'Simpan di tempat kering.',
  masa_simpan: '6 bulan',
  peringatan: 'Aman dikonsumsi harian.',
  ukuran: 'Isi 5 Sachet',
  harga: '25000',
  stok: '15',
  foto_url: 'https://example.com/wedang-uwuh.jpg',
  is_unggulan: 'on',
  status: 'aktif'
};

const sampleCaptionLogs = [
  {
    id: 1,
    produk_id: 1,
    nama_produk: 'Kunyit Asam Segar 250 ml',
    platform: 'whatsapp',
    gaya: 'santai',
    isi_caption: 'Segarkan harimu dengan Kunyit Asam Segar 250 ml hanya Rp 14.000!',
    created_at: '2026-11-19T08:00:00.000Z'
  },
  {
    id: 2,
    produk_id: 2,
    nama_produk: 'Beras Kencur Hangat 250 ml',
    platform: 'instagram',
    gaya: 'formal',
    isi_caption: 'Warisan kencur pilihan dalam botol higienis. #SeduhRimba #JamuTradisional',
    created_at: '2026-11-19T09:00:00.000Z'
  }
];

module.exports = {
  sampleCategories,
  sampleProducts,
  validNewProductPayload,
  sampleCaptionLogs
};
