const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const { UniqueConstraintError } = require('sequelize');

const { User } = require('../models');


// Открытие страницы регистрации

function showRegister(req, res) {

    res.render('auth/register', {
        errors: [],
        form: {}
    });

}


// Регистрация пользователя

async function register(req, res, next) {

    try {

        const { name, email, password } = req.body;

        const form = {
            name,
            email
        };

        // Получение ошибок валидации
        const errors = validationResult(req);

        if (!errors.isEmpty()) {

            return res.status(400).render('auth/register', {
                errors: errors.array().map(error => error.msg),
                form
            });

        }

        // Проверка существования пользователя

        const existingUser = await User.findOne({
            where: { email: email }
        });

        if (existingUser) {

            return res.status(409).render('auth/register', {
                errors: ['Пользователь с таким email уже существует'],
                form
            });

        }

        // Хеширование пароля

        const hashedPassword = await bcrypt.hash(password, 10);

// Создание пользователя

const user = await User.create({
    name: name,
    email: email,
    password: hashedPassword,
    role: 'user',
    lastLogin: new Date()
});

// Автоматическое создание сессии после регистрации

req.session.regenerate(error => {

    if (error) {
        return next(error);
    }

    req.session.user = {
        id: user.id,
        name: user.name,
        role: user.role
    };

    req.session.save(error => {

        if (error) {
            return next(error);
        }

        // Переход в личный профиль

        res.redirect('/');

    });

});

    } catch (error) {

        if (error instanceof UniqueConstraintError) {

            return res.status(409).render('auth/register', {
                errors: ['Пользователь с таким email уже существует'],
                form: {
                    name: req.body.name,
                    email: req.body.email
                }
            });

        }

        next(error);
    }
}


// Открытие страницы входа

function showLogin(req, res) {

    res.render('auth/login', {
        errors: [],
        form: {}
    });

}


// Вход пользователя

async function login(req, res, next) {

    try {

        const { email, password } = req.body;

        // Проверка введённых данных

        const errors = validationResult(req);

        if (!errors.isEmpty()) {

            return res.status(400).render('auth/login', {
                errors: errors.array().map(error => error.msg),
                form: { email }
            });

        }

        // Поиск пользователя по email

        const user = await User.findOne({
            where: { email: email }
        });

        // Проверка пользователя и пароля

        if (!user || !(await bcrypt.compare(password, user.password))) {

            return res.status(401).render('auth/login', {
                errors: ['Неверный email или пароль'],
                form: { email }
            });

        }

        // Обновление даты последнего входа

        await user.update({
            lastLogin: new Date()
        });

        // Создание новой сессии

        req.session.regenerate(error => {

            if (error) {
                return next(error);
            }

            req.session.user = {
                id: user.id,
                name: user.name,
                role: user.role
            };

            req.session.save(error => {

                if (error) {
                    return next(error);
                }

                res.redirect('/');

            });

        });

    } catch (error) {

        next(error);

    }
}


// Выход из аккаунта

function logout(req, res, next) {

    req.session.destroy(error => {

        if (error) {
            return next(error);
        }

        res.clearCookie('fitclub.sid');

        res.redirect('/login');

    });

}


// Просмотр личного профиля

async function profile(req, res, next) {

    try {

        const user = await User.findByPk(
            req.session.user.id,
            {
                attributes: {
                    exclude: ['password']
                }
            }
        );

        if (!user) {

            return res.status(404).render('404');

        }

        res.render('auth/profile', {
            user: user
        });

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