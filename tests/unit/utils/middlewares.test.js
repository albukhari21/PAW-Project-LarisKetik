// tests/unit/utils/middlewares.test.js
const validateChatInput = require('../../../middlewares/validateChatInput');
const { isAuthenticated, isGuest } = require('../../../middlewares/authMiddleware');
const requestLogger = require('../../../middlewares/logger');

const createMockRes = () => {
  const res = {
    statusCode: 200,
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
    redirect: vi.fn().mockReturnThis(),
    on: vi.fn((event, cb) => {
      if (event === 'finish') res._finishCallback = cb;
    })
  };
  return res;
};

describe('Unit Test - validateChatInput middleware', () => {
  it('harus meloloskan pesan valid dan menyimpannya dalam req.sanitizedMessage', () => {
    const req = { body: { message: '  Apa manfaat Kunyit Asam?  ' } };
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.sanitizedMessage).toBe('Apa manfaat Kunyit Asam?');
    expect(res.status).not.toHaveBeenCalled();
  });

  it('harus menolak jika field message tidak ada atau bukan string', () => {
    const req = { body: { message: 12345 } };
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Field "message" wajib diisi dengan teks string'
      })
    );
  });

  it('harus menolak pesan kosong atau hanya spasi', () => {
    const req = { body: { message: '    ' } };
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Pesan tidak boleh kosong'
      })
    );
  });

  it('harus menolak pesan kurang dari 2 karakter', () => {
    const req = { body: { message: 'a' } };
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Pesan terlalu pendek, minimal 2 karakter'
      })
    );
  });

  it('harus menolak pesan melebihi 500 karakter', () => {
    const req = { body: { message: 'A'.repeat(501) } };
    const res = createMockRes();
    const next = vi.fn();

    validateChatInput(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        message: 'Pesan terlalu panjang, maksimal 500 karakter'
      })
    );
  });
});

describe('Unit Test - authMiddleware (isAuthenticated & isGuest)', () => {
  it('isAuthenticated harus memanggil next() jika sesi admin aktif', () => {
    const req = { session: { isAdmin: true, adminUser: 'buwati' } };
    const res = createMockRes();
    const next = vi.fn();

    isAuthenticated(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('isAuthenticated harus redirect ke /admin/login jika belum login', () => {
    const req = { session: {} };
    const res = createMockRes();
    const next = vi.fn();

    isAuthenticated(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith('/admin/login');
  });

  it('isGuest harus memanggil next() jika belum login', () => {
    const req = { session: {} };
    const res = createMockRes();
    const next = vi.fn();

    isGuest(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.redirect).not.toHaveBeenCalled();
  });

  it('isGuest harus redirect ke /admin/produk jika sudah login sebagai admin', () => {
    const req = { session: { isAdmin: true } };
    const res = createMockRes();
    const next = vi.fn();

    isGuest(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith('/admin/produk');
  });
});

describe('Unit Test - requestLogger middleware', () => {
  it('harus memanggil next() dan mencatat log ketika response finish', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const req = { method: 'GET', originalUrl: '/katalog' };
    const res = createMockRes();
    const next = vi.fn();

    requestLogger(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(res.on).toHaveBeenCalledWith('finish', expect.any(Function));

    res._finishCallback();
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('[LOGGER] GET /katalog | Status: 200'));
  });
});

describe('Unit Test - uploadMiddleware (Multer fileFilter)', () => {
  const upload = require('../../../middlewares/uploadMiddleware');

  it('harus menerima format gambar JPG, PNG, dan WEBP', () => {
    const cb = vi.fn();
    upload.fileFilter({}, { mimetype: 'image/jpeg' }, cb);
    expect(cb).toHaveBeenCalledWith(null, true);

    const cbPng = vi.fn();
    upload.fileFilter({}, { mimetype: 'image/png' }, cbPng);
    expect(cbPng).toHaveBeenCalledWith(null, true);
  });

  it('harus menolak format file selain gambar yang diizinkan', () => {
    const cb = vi.fn();
    upload.fileFilter({}, { mimetype: 'application/pdf' }, cb);
    expect(cb).toHaveBeenCalledWith(expect.any(Error), false);
    expect(cb.mock.calls[0][0].message).toContain('Format file tidak didukung');
  });
});

describe('Unit Test - securityHeaders middleware (CSP & XSS Protection)', () => {
  const securityHeaders = require('../../../middlewares/securityHeaders');

  it('harus menyetel Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, dan Referrer-Policy', () => {
    const headers = {};
    const res = {
      setHeader: vi.fn((k, v) => {
        headers[k] = v;
      })
    };
    const next = vi.fn();

    securityHeaders({}, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(headers['Content-Security-Policy']).toContain("default-src 'self'");
    expect(headers['Content-Security-Policy']).toContain("object-src 'none'");
    expect(headers['X-Content-Type-Options']).toBe('nosniff');
    expect(headers['X-Frame-Options']).toBe('DENY');
    expect(headers['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
  });
});
