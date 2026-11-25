const express = require('express');
const {
  register,
  login,
  getMe,
  githubAuthRedirect,
  githubCallback
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateRegister,
  validateLogin
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/me', protect, getMe);
router.get('/github', githubAuthRedirect);
router.get('/github/callback', githubCallback);

module.exports = router;
