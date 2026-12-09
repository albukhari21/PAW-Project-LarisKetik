// tests/fixtures/users.js
// Data fixture akun admin Bu Wati untuk pengujian autentikasi & panel admin

const config = require('../../config/appConfig');

module.exports = {
  validAdmin: {
    username: config.adminUser,
    password: config.adminPass
  },
  invalidPasswordAdmin: {
    username: config.adminUser,
    password: 'password-salah-123'
  },
  invalidUsernameAdmin: {
    username: 'bukan_admin',
    password: config.adminPass
  },
  emptyCredentials: {
    username: '',
    password: ''
  }
};
