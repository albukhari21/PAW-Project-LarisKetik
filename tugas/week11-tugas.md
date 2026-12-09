# Week 11 — Implementasi Unit Testing, Integration Testing & Code Coverage

**Project:** Seduh Rimba (Website Katalog UMKM Jamu Tradisional & Integrasi Generative AI)  
**Test Runner:** Vitest v5.1.2 + Supertest v7.3.2  
**Coverage Provider:** `@vitest/coverage-v8`  

---

## 1. Struktur Folder Testing

Pengujian diorganisasi dengan pemisahan yang jelas antara **Unit Testing**, **Integration Testing**, **Fixtures**, dan **Setup**:

```text
├── tests/
│   ├── unit/
│   │   ├── controllers/
│   │   │   ├── adminCaptionController.test.js
│   │   │   ├── adminCategoryController.test.js
│   │   │   ├── adminProductController.test.js
│   │   │   ├── apiController.test.js
│   │   │   ├── authController.test.js
│   │   │   ├── chatController.test.js
│   │   │   └── publicController.test.js
│   │   ├── models/
│   │   │   └── models.test.js
│   │   ├── services/
│   │   │   ├── geminiService.test.js
│   │   │   └── promptBuilder.test.js
│   │   └── utils/
│   │       ├── middlewares.test.js
│   │       └── responseFormatter.test.js
│   ├── integration/
│   │   ├── auth.test.js
│   │   ├── caption.test.js
│   │   ├── chat.test.js
│   │   └── products.test.js
│   ├── fixtures/
│   │   ├── products.js
│   │   └── users.js
│   └── setup/
│       └── test-setup.js
├── vitest.config.js
└── tugas/
    └── week11-tugas.md
```

---

## 2. Ringkasan Hasil Pengujian

| Kategori Pengujian | Perintah Eksekusi | File Test | Total Test Case | Status |
|---|---|---:|---:|---|
| **Unit Testing** | `npm run test:unit` | 12 file | 77 passed | ✅ Lulus 100% |
| **Integration Testing** | `npm run test:integration` | 4 file | 23 passed | ✅ Lulus 100% |
| **Seluruh Suite + Coverage** | `npx vitest run --coverage` | 16 file | 100 passed | ✅ Lulus 100% |

### Ringkasan Metrik Code Coverage (V8)

| Layer / File | % Statements | % Branches | % Functions | % Lines |
|---|---:|---:|---:|---:|
| **All files (Total)** | **89.43%** | **78.61%** | **95.71%** | **89.73%** |
| `controllers/` | 81.25% | 74.56% | 100.00% | 81.81% |
| `middlewares/` | 89.47% | 92.00% | 66.66% | 89.47% |
| `models/` | 100.00% | 78.94% | 100.00% | 100.00% |
| `routes/` | 100.00% | 100.00% | 100.00% | 100.00% |
| `services/` | 97.46% | 86.76% | 100.00% | 97.43% |
| `utils/` | 100.00% | 100.00% | 100.00% | 100.00% |

---

## 3. Dokumentasi Screenshot Hasil Pengujian

### Screenshot 1 — Unit Testing
Perintah yang dijalankan:
```bash
npm run test:unit
```

![Hasil Unit Testing](./screenshots/unit-testing.png)

**Cakupan Unit Testing (12 file, 77 test case):**
- **Utils & Middlewares:** `responseFormatter`, validasi input chat (`validateChatInput` untuk pesan kosong, terlalu pendek, > 500 karakter, dan sanitasi), autentikasi sesi (`isAuthenticated`, `isGuest`), logger request, serta filter format file Multer (`uploadMiddleware`).
- **Services:** `promptBuilder` (format WhatsApp, Instagram, TikTok, gaya bahasa, catatan promo, fallback stok habis) dan `geminiService` (injeksi data produk aktif, 7 guardrail prompt, penanganan rate limit 429 dan error fallback).
- **Models:** Query terparameterisasi pada `ProductModel`, `CategoryModel` (termasuk proteksi hapus kategori yang masih dipakai produk), dan `CaptionLogModel`.
- **Controllers:** `authController`, `chatController`, `adminProductController`, `adminCategoryController`, `adminCaptionController`, `publicController`, dan `apiController`.

---

### Screenshot 2 — Integration Testing
Perintah yang dijalankan:
```bash
npm run test:integration
```

![Hasil Integration Testing](./screenshots/integration-testing.png)

**Cakupan Integration Testing (4 file, 23 test case menggunakan Supertest):**
1. **Alur Autentikasi (`tests/integration/auth.test.js`):** Request `GET/POST /admin/login` -> validasi input & kredensial -> pembuatan cookie session -> akses rute terproteksi `/admin/produk` -> guest guard -> `GET /admin/logout` -> verifikasi sesi terhapus.
2. **Alur Halaman Publik, REST API & Admin CRUD (`tests/integration/products.test.js`):** Interaksi penuh Express route -> middleware -> controller -> model untuk Beranda (`/`), Katalog (`/katalog?search=...&kategori=...`), Detail Slug (`/produk/:slug` & 404), Tentang (`/tentang`), REST API (`/api/status`, `/api/produk`, CRUD), serta CRUD Admin terautentikasi.
3. **Alur Chatbot AI (`tests/integration/chat.test.js`):** Request `POST /api/chat` -> `chatRateLimiter` -> `validateChatInput` -> `chatController` -> `geminiService` -> response JSON (skenario sukses dengan `produkSlug`, input tidak valid 400, dan fallback error Gemini).
4. **Alur Generator Caption Promosi AI (`tests/integration/caption.test.js`):** Proteksi sesi -> `GET /admin/caption` -> `POST /admin/caption/generate` (route -> auth -> controller -> `promptBuilder` -> `geminiService`) -> `POST /admin/caption/simpan` -> `POST /admin/caption/hapus/:id`.

---

### Screenshot 3 — Code Coverage
Perintah yang dijalankan:
```bash
npx vitest run --coverage
```

![Hasil Code Coverage](./screenshots/code-coverage.png)

Laporan *code coverage* menggunakan `@vitest/coverage-v8` menunjukkan:
- **Statements:** `89.43%`
- **Branches:** `78.61%`
- **Functions:** `95.71%`
- **Lines:** `89.73%`
