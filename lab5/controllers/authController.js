const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const { User } = require('../models');

// Страница регистрации
function showRegister(req, res) {
    if (req.session.user) {
        return res.redirect('/courses');
    }

    res.render('auth/register', {
        errors: [],
        formData: {}
    });
}

// Регистрация нового пользователя
async function register(req, res, next) {
    try {
        const errors = validationResult(req);

        const formData = {
            name: req.body.name || '',
            email: req.body.email || ''
        };

        if (!errors.isEmpty()) {
            return res.status(400).render('auth/register', {
                errors: errors.array().map(error => error.msg),
                formData
            });
        }

        const { name, email, password } = req.body;

        const existingUser = await User.findOne({
            where: { email }
        });

        if (existingUser) {
            return res.status(409).render('auth/register', {
                errors: ['Этот email уже зарегистрирован'],
                formData
            });
        }

        // Хешируем пароль перед сохранением
        const rounds = Number(process.env.BCRYPT_ROUNDS) || 10;
        const hashedPassword = await bcrypt.hash(password, rounds);

        // Создаём пользователя в PostgreSQL
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'user',
            lastLogin: new Date()
        });

        // Создаём новую сессию
        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        // Сохраняем данные пользователя в сессии
        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Сохраняем сессию
        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        // Автоматически переходим на главную
        res.redirect('/courses');

    } catch (error) {
        next(error);
    }
}

// Страница входа
function showLogin(req, res) {
    if (req.session.user) {
        return res.redirect('/courses');
    }

    res.render('auth/login', {
        errors: [],
        email: ''
    });
}

// Вход пользователя
async function login(req, res, next) {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('auth/login', {
                errors: errors.array().map(error => error.msg),
                email: req.body.email || ''
            });
        }

        const { email, password } = req.body;

        const user = await User.findOne({
            where: { email }
        });

        const passwordCorrect = user
            ? await bcrypt.compare(password, user.password)
            : false;

        if (!user || !passwordCorrect) {
            return res.status(401).render('auth/login', {
                errors: ['Неверный email или пароль'],
                email
            });
        }

        // Обновляем сессию после успешного входа
        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        // Запоминаем время последнего входа
        user.lastLogin = new Date();
        await user.save();

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        res.redirect('/courses');

    } catch (error) {
        next(error);
    }
}

// Выход пользователя
async function logout(req, res, next) {
    try {
        await new Promise((resolve, reject) => {
            req.session.destroy(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        res.clearCookie('connect.sid');
        res.redirect('/login');

    } catch (error) {
        next(error);
    }
}

// Профиль пользователя
async function profile(req, res, next) {
    try {
        const user = await User.findByPk(req.session.user.id);

        if (!user) {
            const error = new Error('Пользователь не найден');
            error.status = 404;
            return next(error);
        }

        res.render('profile', { user });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    showRegister,
    register,
    showLogin,
    login,
    logout,
    profile
};
