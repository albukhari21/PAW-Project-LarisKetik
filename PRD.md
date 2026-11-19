# Product Requirements Document (PRD)

---

## Header
*Dokumen Kebutuhan Produk - Pengembangan Aplikasi Web*

| Field | Isi |
|---|---|
| **Nama Produk** | **Seduh Rimba** (Website Katalog UMKM Jamu Tradisional & Integrasi Generative AI) |
| **Versi / Tanggal** | v2.0 / 19 November 2026 |
| **Penulis (Nama & NIM)** | Al-Bukhari Insan Kamil |
| **Status** | Final Draft / Ready for Review |

---

## 1. Problem Statement & Latar Belakang

Pelaku usaha mikro, kecil, dan menengah (UMKM) jamu dan minuman herbal tradisional, seperti **Bu Wati (42 tahun)** pemilik *Seduh Rimba* di Yogyakarta, menghadapi tantangan besar dalam mengelola operasional katalog produk dan pemasaran digital secara mandiri:

1. **Informasi Produk Tersebar & Pertanyaan Berulang:** Informasi penting seperti komposisi rimpang, aturan masa simpan di dalam kulkas (7 hari), harga, dan cara penyajian sering kali tersebar secara tidak terstruktur di riwayat obrolan WhatsApp. Calon pembeli menanyakan pertanyaan yang sama berulang kali, menyita waktu pemilik yang seharusnya fokus pada proses produksi jamu higienis.
2. **Kewalahan Meracik Konten Pemasaran Multi-Saluran:** Pemilik toko tidak memiliki tim pemasaran atau keahlian merangkai kata (*copywriting*). Akibatnya, pembuatan takarir promosi untuk siaran WhatsApp, kiriman Instagram, maupun video TikTok sering terhenti karena kebuntuan ide, membuat jadwal promosi tidak konsisten.
3. **Kekhawatiran Keamanan Konsumsi & Risiko Klaim Kesehatan Palsu:** Pelanggan (seperti pekerja kantoran muda atau ibu hamil) membutuhkan kejelasan informasi keamanan konsumsi herbal tanpa terjebak klaim penyembuhan medis berlebihan (*overclaim* atau klaim palsu menyembuhkan penyakit kronis) yang berbahaya bagi kesehatan konsumen dan melanggar etika kefarmasian herbal.

Solusi digital sangat dibutuhkan berupa **website katalog UMKM terpusat yang terintegrasi dengan Generative AI**: menghadirkan etalase jamu transparan dengan tombol pemesanan langsung ke WhatsApp (`wa.me`), **Chatbot Asisten Pembeli 24/7** yang menjawab berdasarkan data riil produk di database dengan *guardrail* medis ketat, serta **Generator Caption Promosi** di panel admin untuk membantu pemilik meracik konten promosi siap pakai dalam hitungan detik.

---

## 2. Goals & Non-Goals

### Goals:
- **G-01:** Menyediakan etalase katalog web terpusat yang menampilkan informasi faktual jamu (komposisi, rasa, khasiat tradisional, cara penyajian, peringatan konsumsi) serta memfasilitasi pemesanan langsung ke WhatsApp Bu Wati dalam 1 klik.
- **G-02:** Menghadirkan Chatbot Asisten Pembeli cerdas berbasis Google Gemini AI yang mampu menjawab pertanyaan pelanggan secara *realtime* berdasarkan data PostgreSQL aktif, dengan kepatuhan 100% terhadap etika kesehatan (menolak klaim kuratif medis dan menggunakan frasa *"secara tradisional"*).
- **G-03:** Memangkas waktu pemilik UMKM dalam meracik teks promosi harian multi-platform (WhatsApp, Instagram, TikTok) dari yang sebelumnya memakan waktu 15–20 menit menjadi selesai di bawah 15 detik.
- **G-04:** Menyediakan panel administrasi berbasis sesi (*express-session*) yang ramah pengguna ponsel (*mobile-first*) bagi Bu Wati untuk mengelola stok, harga, foto produk, dan riwayat caption promosi.

### Non-Goals (Sengaja Tidak Dikerjakan pada Versi Ini):
- Aplikasi tidak mengintegrasikan *Payment Gateway* otomatis (seperti Midtrans/Xendit); kesepakatan pembayaran dan bukti transfer dilakukan secara langsung melalui jalur obrolan WhatsApp.
- Aplikasi tidak menggunakan WhatsApp Business API resmi berbayar untuk pengiriman pesan siaran otomatis (*auto-broadcast* tanpa intervensi manusia).
- Aplikasi tidak menyediakan sistem pelacakan resi ekspedisi terintegrasi secara otomatis (*shipping aggregator* pihak ketiga).
- Aplikasi tidak menerapkan arsitektur *Multi-Tenant* atau multi-role toko (hanya dikhususkan untuk 1 UMKM: Seduh Rimba).

---

## 3. Success Metrics

| ID | Metrik | Target | Cara Pengukuran |
|---|---|---|---|
| **M-01** | **Waktu Penyelesaian Alur Pemesanan (*Time on Task*)** | < 60 detik | Rata-rata waktu yang dibutuhkan pengunjung dari membuka katalog, melihat detail jamu, hingga menekan tombol "Pesan via WhatsApp". |
| **M-02** | **Kepatuhan Guardrail Kesehatan & Anti-Halusinasi AI** | 100% Lolos Uji | Pengujian berkala di mana Chatbot AI menolak pertanyaan medis kuratif (*cure claims*) dan menolak topik di luar lingkup (*out-of-scope*) seperti tugas coding/politik. |
| **M-03** | **Efisiensi Pembuatan Caption Promosi Admin** | < 15 detik per caption | Waktu yang dihabiskan Bu Wati dari memilih produk, memilih platform media, menekan tombol racik AI, hingga menyalin teks siap publikasi. |
| **M-04** | **Skor Kemudahan Penggunaan (*Single Ease Question* / SEQ)** | Rata-rata ≥ 6.2 (Skala 1–7) | Pengujian kegunaan (*usability testing*) terhadap responden pembeli dan pemilik UMKM. |
| **M-05** | **Tingkat Keberhasilan Tugas (*Task Completion Rate*)** | ≥ 95% | Responden uji coba berhasil melakukan pencarian jamu, filter kategori, dan simulasi pemesanan tanpa asistensi manual. |

---

## 4. Target User / Persona

| Persona | Deskripsi | Kebutuhan Utama |
|---|---|---|
| **Bu Wati (42 tahun)**<br>*(Primary Persona - Pemilik UMKM)* | Pendiri dan peracik jamu tradisional Seduh Rimba di Yogyakarta. Mengelola seluruh operasional, stok, dan pesanan secara mandiri dari *smartphone* (literasi teknologi dasar, *mobile-first*). | 1. Panel admin sederhana berbahasa Indonesia untuk mengubah harga, foto, dan stok.<br>2. Generator takarir (caption) promosi instan untuk WhatsApp, Instagram, dan TikTok agar tidak pusing merangkai kata.<br>3. Riwayat caption tersimpan agar materi promosi lama bisa dipakai kembali. |
| **Dimas (26 tahun)**<br>*(Secondary Persona - Konsumen Pekerja)* | Pekerja kantoran di kota besar yang sering merasa lelah, pegal linu, dan ingin mulai hidup sehat dengan mengonsumsi minuman herbal alami siap minum yang higienis. | 1. Tampilan katalog yang bersih, cepat, dan modern dari HP.<br>2. Informasi rasa, ukuran, dan harga yang transparan.<br>3. Tombol pemesanan langsung yang terhubung ke WhatsApp penjual tanpa harus mengisi form checkout yang panjang. |
| **Rina (31 tahun)**<br>*(Tertiary Persona - Konsumen Peduli Kesehatan)* | Ibu muda yang selektif terhadap makanan/minuman yang dikonsumsi keluarganya, memiliki riwayat maag sensitif, dan peduli terhadap keamanan konsumsi rimpang. | 1. Kejelasan kolom komposisi dan masa simpan alami tanpa pengawet sintetik.<br>2. Adanya kotak peringatan konsumsi yang jujur.<br>3. Asisten interaktif (Chatbot) yang bisa ditanya seputar keamanan konsumsi jamu bagi penderita maag atau ibu menyusui. |

---

## 5. User Stories & Acceptance Criteria

| ID | User Story | Acceptance Criteria (Given - When - Then) |
|---|---|---|
| **US-01** | Sebagai pengunjung/calon pembeli, aku ingin mencari jamu berdasarkan kata kunci atau kategori produk di katalog, agar aku bisa menemukan jamu yang sesuai dengan kebutuhanku secara cepat. | **Given** pengguna berada di halaman `/katalog`,<br>**When** pengguna mengetikkan kata kunci (mis. "Kunyit") atau mengeklik pill kategori (mis. "Minuman Botol"),<br>**Then** sistem menampilkan grid produk aktif yang sesuai secara akurat beserta badge ukuran, harga, dan ketersediaan stok. |
| **US-02** | Sebagai calon pembeli, aku ingin melihat detail lengkap jamu (komposisi, khasiat tradisional, rasa, saran penyajian, penyimpanan, dan peringatan) serta memesan langsung via WhatsApp, agar pesananku jelas dan terkonfirmasi langsung oleh pemilik toko. | **Given** pengguna membuka halaman detail produk `/produk/:slug`,<br>**When** pengguna menekan tombol "Pesan Cepat via WhatsApp",<br>**Then** sistem membuka tautan `https://wa.me/{nomor}` dengan teks pesan otomatis yang memuat nama produk, ukuran, dan harga resmi. |
| **US-03** | Sebagai pembeli yang ragu akan keamanan konsumsi, aku ingin bertanya kepada Asisten AI toko tentang khasiat atau peringatan konsumsi jamu tertentu, agar aku mendapatkan jawaban yang ramah, jujur, dan tidak mengarang. | **Given** pengguna membuka widget chatbot di halaman publik,<br>**When** pengguna mengirim pertanyaan tentang produk atau khasiat jamu,<br>**Then** Asisten AI menjawab berdasarkan data produk aktif dari database, menggunakan frasa "secara tradisional", menyarankan konsultasi dokter bila terkait kondisi medis/kehamilan, dan menolak dengan sopan bila ditanya di luar topik toko. |
| **US-04** | Sebagai Bu Wati (pemilik toko), aku ingin masuk ke panel admin dengan satu akun sederhana yang terlindungi sesi, agar hanya aku yang dapat mengubah data katalog dan melihat fitur promosi. | **Given** Bu Wati berada di halaman `/admin/login`,<br>**When** memasukkan username `buwati` dan password yang benar,<br>**Then** sistem membuat sesi login (`express-session`), mengarahkan ke dasbor `/admin/produk`, dan menolak akses jika kredensial salah. |
| **US-05** | Sebagai Bu Wati, aku ingin menambah dan mengubah produk jamu lengkap dengan foto (unggah file atau URL), harga positif, dan stok valid, agar katalog di website selalu mencerminkan stok fisik di dapur. | **Given** Bu Wati berada di form `/admin/produk/tambah`,<br>**When** mengisi seluruh field wajib dan mengunggah gambar pendukung,<br>**Then** sistem memvalidasi kelengkapan data, membuat slug unik otomatis, menyimpan ke database PostgreSQL, dan menampilkannya di katalog toko publik secara instan. |
| **US-06** | Sebagai Bu Wati, aku ingin meracik caption promosi dengan memilih produk, saluran media (WhatsApp / Instagram / TikTok), gaya bahasa, dan catatan promo, agar aku mendapatkan teks jualan siap pakai dalam hitungan detik. | **Given** Bu Wati berada di halaman `/admin/caption`,<br>**When** memilih produk, memilih platform target, dan menekan tombol "Racik Caption Promosi dengan AI",<br>**Then** sistem memanggil Gemini API dengan prompt terstruktur, memunculkan hasil di textarea yang dapat diedit, menyediakan tombol 1-klik "Salin Teks", dan tombol "Simpan ke Riwayat". |

---

## 6. Fitur & Prioritas (MoSCoW)

| ID Fitur | Nama Fitur | Terkait US | Prioritas | Alasan Prioritas |
|---|---|---|---|---|
| **F-01** | **Katalog Publik & Pencarian/Filter Kategori** | US-01 | **Must** | Fungsi inti (*core value*) etalase web UMKM. Tanpa katalog publik, calon pembeli tidak dapat melihat varian jamu yang dijual. |
| **F-02** | **Halaman Detail Berbasis Slug & Integrasi WhatsApp Order** | US-02 | **Must** | Menjadi jembatan konversi penjualan utama dari pengunjung web menjadi transaksi nyata di WhatsApp pemilik UMKM. |
| **F-03** | **Chatbot AI Asisten Pembeli & Guardrails Etika** | US-03 | **Must** | Fitur inovasi utama integrasi AI pada sisi pembeli untuk menjawab pertanyaan berulang seputar komposisi dan keamanan konsumsi 24/7. |
| **F-04** | **Panel Admin & Manajemen CRUD Produk/Kategori** | US-04, US-05 | **Must** | Krusial agar pemilik UMKM dapat memperbarui harga, ketersediaan stok, dan foto jamu secara mandiri tanpa bantuan programmer. |
| **F-05** | **Generator Caption AI Multi-Platform & Riwayat Log** | US-06 | **Should** | Sangat penting untuk memecahkan masalah kebuntuan ide promosi Bu Wati di WhatsApp, Instagram, dan TikTok, serta menyimpan arsip promosi. |
| **F-06** | **Proteksi Rate Limiting & Validasi Keamanan Input** | US-03, US-06 | **Should** | Mencegah penyalahgunaan kuota Gemini API (maks 30 req/15 menit per IP) dan mencegah serangan injeksi input / XSS. |
| **F-07** | **Tombol Prefill Konteks Produk di Chatbot ("Tanya Asisten")** | US-03 | **Could** | Mempermudah calon pembeli saat berada di halaman detail agar konteks jamu langsung terisi otomatis ke kolom chat. |
| **F-08** | **Integrasi Payment Gateway Otomatis (Midtrans / Xendit)** | Non-Goals | **Won’t** | Sengaja tidak dikerjakan agar sistem tetap ringan, gratis, dan sesuai kebiasaan transaksi UMKM lokal yang mengutamakan komunikasi via WhatsApp. |
| **F-09** | **Pengiriman Siaran Otomatis (WhatsApp Auto-Posting Bot)** | Non-Goals | **Won’t** | Ditiadakan untuk menghindari biaya tinggi API WhatsApp Business resmi dan risiko pemblokiran nomor akun pemilik UMKM. |

---

## 7. Scope & Out of Scope

- **In-Scope (Versi 2.0 Saat Ini):**
  - Halaman publik: Beranda dengan *Hero Brand* dinamis, Katalog Jamu dengan filter & pencarian, Detail Jamu berbasis *slug* URL ramah SEO, dan Halaman Tentang Profil UMKM Bu Wati.
  - Widget mengambang Chatbot Asisten Pembeli dengan injeksi data PostgreSQL secara *real-time*.
  - Panel admin terproteksi sesi (`/admin/login`, `/admin/produk`, `/admin/kategori`, `/admin/caption`).
  - Fitur unggah foto produk dengan `multer` (JPG, PNG, WEBP, maks 2MB) dan input alternatif via URL.
  - Generator Caption Promosi untuk 3 platform (WhatsApp Broadcast, Instagram Storytelling, TikTok Hook) dengan 3 gaya bahasa (Santai, Formal, Promo).
  - Penyimpanan riwayat caption di tabel `caption_log` dengan fitur salin cepat dan hapus riwayat.
- **Out-of-Scope:**
  - Modul keranjang belanja (*shopping cart*) multi-item dan *checkout* daring dengan ongkos kirim otomatis.
  - Sistem multi-pengguna / multi-role pembeli (pembeli tidak perlu registrasi/login akun).
  - Manajemen akuntansi / pembukuan laba-rugi keuangan toko.

---

## 8. Asumsi, Dependensi & Batasan (*Constraints*)

### Asumsi:
1. Pemilik UMKM (Bu Wati) mengoperasikan pengelolaan toko menggunakan perangkat ponsel pintar (*smartphone*) atau laptop dengan peramban modern (*browser* Chrome/Edge).
2. Sebagian besar calon konsumen telah terbiasa menggunakan aplikasi WhatsApp untuk bertransaksi secara daring.

### Dependensi:
1. **Google Gemini API (`gemini-3.5-flash-lite`):** Ketergantungan terhadap ketersediaan server dan kuota API Google AI untuk menghasilkan respons percakapan dan takarir promosi.
2. **PostgreSQL Database 18 (pgAdmin 4):** Ketergantungan terhadap server database relasional lokal untuk menyimpan tabel `kategori`, `produk`, dan `caption_log`.
3. **Node.js Package Ecosystem:** Pustaka pihak ketiga mencakup `express`, `pg`, `ejs`, `multer`, `express-session`, dan `express-rate-limit`.

### Batasan (*Constraints*):
1. **Arsitektur Backend-Only AI:** Seluruh pemanggilan kecerdasan buatan wajib melalui backend Node.js; API Key tidak boleh terekspos di sisi peramban klien (*frontend*).
2. **Kepatuhan Medis:** Sistem dilarang memberikan diagnosis penyakit atau resep pengobatan medis pengganti dokter.

---

## 9. Analisis Risiko & Strategi Mitigasi

| Risiko Potensial | Dampak Terhadap Produk | Strategi Mitigasi yang Diterapkan |
|---|---|---|
| **Halusinasi AI / Klaim Kesehatan Berlebihan (*Overclaiming*)** | Konsumen salah paham menganggap jamu adalah obat penyembuh diabetes/kanker, berisiko terhadap hukum dan etika kesehatan. | **Mitigasi Teknis:** Injeksi data PostgreSQL aktif secara realtime (*Grounding*) + 7 *System Guardrails* yang mewajibkan frasa *"secara tradisional"* dan instruksi tegas menolak klaim kuratif medis. |
| **Keterbatasan Kuota API / Lonjakan Request (*Rate Limit Exceeded*)** | Layanan chatbot atau generator caption macet saat diakses oleh banyak pengguna secara bersamaan. | **Mitigasi Teknis:** Memasang middleware `express-rate-limit` (30 req / 15 menit per IP), optimasi `maxOutputTokens`, serta menampilkan pesan kesalahan ramah (*fallback message*). |
| **Kebocoran Kredensial dan API Key** | Kunci API disalahgunakan pihak tidak bertanggung jawab sehingga kuota habis atau tagihan membengkak. | **Mitigasi Teknis:** Menyimpan seluruh variabel rahasia pada berkas `.env`, mendaftarkan `.env` pada [.gitignore](.gitignore), serta menyediakan [.env.example](.env.example) bersih untuk pengujian. |
| **Serangan XSS pada Widget Chatbot** | Pengguna nakal menyisipkan skrip jahat HTML/JS melalui pesan chat. | **Mitigasi Teknis:** Sanitasi masukan dan penerapan fungsi *HTML entity escaping* pada seluruh keluaran teks percakapan di [views/partials/chatWidget.ejs](views/partials/chatWidget.ejs). |

---

*Disetujui untuk diuji dan dipresentasikan pada Ujian Proyek Pengembangan Aplikasi Web.*
