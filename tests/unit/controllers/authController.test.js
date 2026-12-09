// tests/unit/controllers/authController.test.js
const authController = require('../../../controllers/authController');
const { validAdmin, invalidPasswordAdmin, emptyCredentials } = require('../../fixtures/users');

const createMockRes = () => ({
  render: vi.fn(),
  redirect: vi.fn()
});

describe('Unit Test - authController', () => {
  it('getLogin harus merender halaman admin/login dengan pesan query', () => {
    const req = { query: { error: 'Sesi habis', success: null } };
    const res = createMockRes();

    authController.getLogin(req, res);

    expect(res.render).toHaveBeenCalledWith('admin/login', {
      pageTitle: 'Login Pemilik Toko - Seduh Rimba',
      error: 'Sesi habis',
      success: null
    });
  });

  it('postLogin harus menolak jika username atau password kosong', () => {
    const req = { body: emptyCredentials, session: {} };
    const res = createMockRes();

    authController.postLogin(req, res);

    expect(res.render).toHaveBeenCalledWith(
      'admin/login',
      expect.objectContaining({
        error: 'Username dan password wajib diisi!'
      })
    );
    expect(req.session.isAdmin).toBeUndefined();
  });

  it('postLogin harus menyetel session admin dan redirect ke /admin/produk jika kredensial valid', () => {
    const req = { body: validAdmin, session: {} };
    const res = createMockRes();

    authController.postLogin(req, res);

    expect(req.session.isAdmin).toBe(true);
    expect(req.session.adminUser).toBe(validAdmin.username);
    expect(res.redirect).toHaveBeenCalledWith('/admin/produk');
  });

  it('postLogin harus merender error jika password salah', () => {
    const req = { body: invalidPasswordAdmin, session: {} };
    const res = createMockRes();

    authController.postLogin(req, res);

    expect(req.session.isAdmin).toBeUndefined();
    expect(res.render).toHaveBeenCalledWith(
      'admin/login',
      expect.objectContaining({
        error: 'Username atau password salah. Silakan coba lagi.'
      })
    );
  });

  it('getLogout harus menghancurkan session dan redirect ke /admin/login', () => {
    const req = {
      session: {
        destroy: vi.fn((cb) => cb())
      }
    };
    const res = createMockRes();

    authController.getLogout(req, res);

    expect(req.session.destroy).toHaveBeenCalledTimes(1);
    expect(res.redirect).toHaveBeenCalledWith('/admin/login?success=Anda berhasil keluar dari sistem');
  });
});
