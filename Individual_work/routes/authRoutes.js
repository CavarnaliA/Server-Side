const express = require('express');

const authController = require('../controllers/authController');

const {
    registerRules,
    loginRules
} = require('../middleware/validation');

const {
    isAuthenticated
} = require('../middleware/auth');

const router = express.Router();


// Регистрация

router.get('/register', authController.showRegister);

router.post(
    '/register',
    registerRules,
    authController.register
);


// Вход

router.get('/login', authController.showLogin);

router.post(
    '/login',
    loginRules,
    authController.login
);


// Выход

router.post(
    '/logout',
    isAuthenticated,
    authController.logout
);


// Личный профиль

router.get(
    '/profile',
    isAuthenticated,
    authController.profile
);


module.exports = router;