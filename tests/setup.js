// Runs before every test file: fixed env so tests never depend on your real .env
process.env.NODE_ENV='test'
process.env.JWTSECRET='test-secret'
