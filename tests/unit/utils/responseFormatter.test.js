// tests/unit/utils/responseFormatter.test.js
const { formatResponse } = require('../../../utils/responseFormatter');

describe('Unit Test - responseFormatter utility', () => {
  it('harus mengembalikan format respons sukses dengan data dan timestamp ISO', () => {
    const payload = { id: 1, nama_produk: 'Kunyit Asam Segar 250 ml' };
    const result = formatResponse(true, 'Berhasil mengambil data', payload);

    expect(result.success).toBe(true);
    expect(result.message).toBe('Berhasil mengambil data');
    expect(result.data).toEqual(payload);
    expect(typeof result.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
  });

  it('harus mengembalikan data null secara default apabila parameter data tidak diberikan', () => {
    const result = formatResponse(false, 'Terjadi kesalahan validasi');

    expect(result.success).toBe(false);
    expect(result.message).toBe('Terjadi kesalahan validasi');
    expect(result.data).toBeNull();
  });
});
