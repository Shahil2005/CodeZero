const express = require('express');
const { register, login, me } = require('../controllers/auth');
const { registerValidator, loginValidator } = require('../validators/auth');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerValidator, validate, register);
router.post('/login', loginValidator, validate, login);
router.get('/me', auth, me);

module.exports = router;
