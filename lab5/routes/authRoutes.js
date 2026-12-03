
const express = require('express');
const authController = require('../controllers/authController');

const {
    registerValidation,
    loginValidation
} = require('../middleware/validation');

const { isAuthenticated } = require('../middleware/auth');

const router = express.Router();

router.get('/register', authController.showRegister);

router.post(
    '/register',
    registerValidation,
    authController.register
);

router.get('/login', authController.showLogin);

router.post(
    '/login',
    loginValidation,
    authController.login
);

router.post(
    '/logout',
    isAuthenticated,
    authController.logout
);

router.get(
    '/profile',
    isAuthenticated,
    authController.profile
);

module.exports = router;
