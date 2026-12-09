// tests/setup/test-setup.js
process.env.NODE_ENV = 'test';
process.env.ADMIN_USER = process.env.ADMIN_USER || 'buwati';
process.env.ADMIN_PASS = process.env.ADMIN_PASS || 'seduh123';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test_session_secret_seduh_rimba';
process.env.WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || '6281234567890';
process.env.GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'test-gemini-api-key';
process.env.GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
