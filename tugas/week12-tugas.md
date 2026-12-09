# Week 12 — Implementasi & Pengujian Keamanan Aplikasi

**Project:** Seduh Rimba (Website Katalog UMKM Jamu Tradisional & Integrasi Generative AI)  
**Fokus Pengujian:** Validasi Input Server-Side, Sanitasi Input, HTML Escaping, SQL Injection, dan Cross-Site Scripting (XSS)

---

## Ringkasan Hasil Pengujian Keamanan

| No | Jenis Pengujian | Target Fitur / Endpoint | Status Awal | Status Akhir |
|---|---|---|---|---|
| 1 | Validasi Input Server-Side | Form Tambah Produk (`POST /admin/produk/tambah`) | ⚠️ Bocor error DB (`numeric field overflow`) | ✅ **Aman** (validasi batas & tipe ketat di controller) |
| 2 | Sanitasi Input | Form Tambah Kategori (`POST /admin/kategori/tambah`) | ⚠️ Baru `.trim()` | ✅ **Aman** (`utils/sanitizer.js` menghapus spasi & tag HTML) |
| 3 | HTML Escaping | Pencarian Katalog (`GET /katalog` — `catalog.ejs`) | ✅ **Aman** (`<%= search %>`) | ✅ **Aman** (`<%= search %>` auto-escape) |
| 4 | SQL Injection | Pencarian Katalog (`GET /katalog` — `productModel.js`) | ✅ **Aman** (*Parameterized Query* `$1`) | ✅ **Aman** |
| 5 | Cross-Site Scripting (XSS) | Widget Chat AI (`POST /api/chat` — `chatWidget.ejs`) | ✅ **Aman** (`escapeHtml()`), ditambah CSP & cookie `httpOnly` | ✅ **Aman** |

---

## 1. Pengujian Validasi Input Server-Side

**Target:** `POST /admin/produk/tambah` (`controllers/adminProductController.js`)  
**Payload Pengujian:**
- Mengubah atribut input pada DevTools (melewati `required`/`min` HTML) lalu memasukkan tipe teks ke field numerik `stok` (`aosidjapsdijap`)
- Memasukkan angka ekstrem pada field `Harga Jual (Rp)`: `99999999999` (11 digit) dan `Jumlah Stok`: `10`

### A. Temuan Awal (Sebelum Perbaikan)
![Validasi Server-Side Sebelum Perbaikan](./screenshots-week12/1a-validasi-sebelum.png)

- **Hasil Pengamatan:** Data tidak tersimpan ke database, tetapi penolakan terjadi di level PostgreSQL sehingga memunculkan pesan error mentah sistem: `Terjadi kesalahan sistem: numeric field overflow` (kolom `DECIMAL(12,2)` tidak menampung angka > 10 digit sebelum koma).
- **Status Awal:** **Rentan terhadap Information Disclosure / Validasi belum lengkap**, karena controller baru memeriksa `numHarga <= 0` tanpa batas maksimum dan masih memakai `parseFloat`/`parseInt` yang meloloskan input campur huruf seperti `14000abc`.

### B. Setelah Perbaikan (Validasi Ketat di Controller)
![Validasi Server-Side Setelah Perbaikan](./screenshots-week12/1b-validasi-sesudah.png)

- **Perbaikan yang Dilakukan:** Menambahkan helper `validateNumericFields()` pada `controllers/adminProductController.js` untuk memeriksa tipe angka secara ketat (`Number()`, `Number.isFinite()`, `Number.isInteger()`) serta menetapkan batas maksimum wajar (`MAX_HARGA = 100.000.000`, `MAX_STOK = 100.000`).
- **Hasil Pengujian Ulang:** Backend langsung menolak di level aplikasi sebelum menyentuh database dengan pesan ramah: *"Harga terlalu besar. Maksimal harga produk yang diizinkan adalah Rp 100.000.000."*
- **Status Akhir:** ✅ **Aman**

---

## 2. Pengujian Sanitasi Input (*Input Sanitization*)

**Target:** `POST /admin/kategori/tambah` (`controllers/adminCategoryController.js` & `utils/sanitizer.js`)  
**Payload Pengujian:**
1. Input berspasi di awal dan akhir: `"   Rizki Ramadan   "`
2. Input mengandung markup HTML: `"<b>tes</b>"`

![Hasil Sanitasi Input pada Kategori Produk](./screenshots-week12/2-sanitasi-input.jpg)

### Perbandingan Sebelum dan Sesudah Sanitasi

| Field | Input Sebelum Sanitasi | Output Sesudah Sanitasi (`sanitizeText`) | Keterangan |
|---|---|---|---|
| `nama_kategori` | `"   Rizki Ramadan   "` | `"Rizki Ramadan"` | Spasi berlebih di awal/akhir dihapus otomatis |
| `nama_kategori` | `"<b>tes</b>"` | `"tes"` | Tag markup `<b>` dan `</b>` dibersihkan tanpa mengubah makna teks valid `"tes"` |

- **Mekanisme Perlindungan:** Utilitas `utils/sanitizer.js` (`sanitizeText`, `sanitizeMultilineText`, dan `sanitizeUrl`) menghapus blok `<script>`/`<style>`, menghapus seluruh tag HTML dengan pola `/<[^>]*>/g`, serta merapikan spasi berlebih dan spasi tepi sebelum data divalidasi atau disimpan ke PostgreSQL.
- **Status:** ✅ **Aman**

---

## 3. Pengujian HTML Escaping (`<%= %>` vs `<%- %>`)

**Target:** Halaman Katalog Produk (`views/public/catalog.ejs` baris 77)  
**Payload Pengujian:**
- `<b>apa gitu</b>`
- `<img src=x onerror=alert(1)>`

![Hasil Pengujian HTML Escaping di Katalog](./screenshots-week12/3-html-escaping.png)

### Analisis & Perbandingan Tag EJS

| Jenis Output EJS | Sintaks | Perilaku Browser terhadap `<img src=x onerror=alert(1)>` & `<b>apa gitu</b>` | Status |
|---|---|---|---|
| **Auto-Escape (Digunakan di Seduh Rimba)** | `<%= search %>` | Karakter `<` dan `>` diubah menjadi entitas HTML (`&lt;`, `&gt;`). Payload tampil sebagai teks literal `"<img src=x onerror=alert(1)>"` tanpa mengeksekusi `alert(1)` ataupun menebalkan teks `<b>`. | ✅ **Aman** |
| **Raw HTML (Tidak digunakan untuk input user)** | `<%- search %>` | Browser mem-parsing input sebagai elemen DOM mentah sehingga tag `<b>` membuat teks menjadi tebal dan event handler `onerror=alert(1)` berpotensi langsung dieksekusi oleh browser. | ❌ **Rentan XSS** |

- **Alasan Keamanan:** Seluruh tampilan EJS pada Seduh Rimba (`views/public/*.ejs` dan `views/admin/**/*.ejs`) menggunakan `<%= ... %>` secara default untuk menampilkan data dinamis maupun input pengguna, sehingga browser tidak pernah menafsirkan input pengguna sebagai tag HTML aktif.
- **Status:** ✅ **Aman**

---

## 4. Pengujian SQL Injection

**Target:** Pencarian Katalog Publik (`GET /katalog?search=...` → `models/productModel.js`)  
**Payload Pengujian:**
```sql
' OR '1'='1
```

![Hasil Pengujian SQL Injection di Katalog](./screenshots-week12/4-sql-injection.png)

### Analisis Hasil Pengujian
- **Hasil Pengamatan:** Saat payload `' OR '1'='1` dikirimkan melalui kolom pencarian katalog, sistem menampilkan **0 produk aktif** (*"Produk Jamu Tidak Ditemukan"*).
- **Penyebab Teknis (Mengapa Aman):** Pada `models/productModel.js`, seluruh query pencarian menggunakan **Parameterized Query** bawaan driver `pg` PostgreSQL:
  ```js
  query += ` AND (LOWER(p.nama_produk) LIKE $1 OR LOWER(p.deskripsi) LIKE $1 OR LOWER(p.manfaat_tradisional) LIKE $1)`;
  params.push(`%${filter.search.toLowerCase()}%`);
  ```
  Nilai `' OR '1'='1` dikirim secara terpisah pada array parameter `$1`, sehingga PostgreSQL memperlakukannya murni sebagai string pencarian literal, bukan sebagai instruksi/logika SQL.
- **Status:** ✅ **Aman**

---

## 5. Pengujian XSS (*Cross-Site Scripting*) & Perlindungan Tambahan (CSP)

**Target:** Widget Chatbot AI Asisten Pembeli (`views/partials/chatWidget.ejs` & `POST /api/chat`)  
**Payload Pengujian:**
```html
<script>alert('XSS dari ' + document.cookie)</script>
```

![Hasil Pengujian XSS pada Widget Chat AI](./screenshots-week12/5-xss-chat.jpg)

### Analisis Hasil Pengujian
- **Hasil Pengamatan:**
  1. Pesan payload `<script>alert('XSS dari ' + document.cookie)</script>` pada gelembung chat pengguna **ditampilkan sebagai teks biasa** dan **tidak memicu eksekusi JavaScript (`alert`)**.
  2. Output balasan dari AI juga ditampilkan melalui fungsi sanitasi/escaping yang aman dan AI menolak perintah tersebut sesuai batasan topik Seduh Rimba.
- **Mekanisme Perlindungan Berlapis (*Defense in Depth*):**
  1. **DOM Output Escaping (`views/partials/chatWidget.ejs`):** Pesan pengguna maupun balasan bot dilewatkan ke fungsi `escapeHtml()` (memanfaatkan `div.innerText` → `div.innerHTML`) sebelum disisipkan ke DOM, sehingga karakter `<script>` dinetralkan menjadi teks biasa.
  2. **Proteksi Cookie Sesi (`app.js`):** Konfigurasi `express-session` disetel `httpOnly: true` dan `sameSite: 'lax'`, sehingga cookie sesi tidak dapat dibaca melalui `document.cookie`.
  3. **HTTP Security Headers (`middlewares/securityHeaders.js`):** Menambahkan header `Content-Security-Policy` (CSP), `X-Content-Type-Options: nosniff`, dan `X-Frame-Options: DENY` di seluruh respons aplikasi.
- **Status:** ✅ **Aman**
