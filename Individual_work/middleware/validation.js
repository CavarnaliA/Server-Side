const { body, param, validationResult } = require('express-validator');

// Регистрация

const registerRules = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Имя должно содержать от 2 до 100 символов'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('Введите корректный email')
        .bail()
        .customSanitizer(value => value.toLowerCase()),

    body('password')
        .isString()
        .bail()
        .isLength({ min: 6 })
        .withMessage('Пароль должен содержать минимум 6 символов'),

    body('confirmPassword')
        .custom((value, { req }) => {
            return value === req.body.password;
        })
        .withMessage('Пароли не совпадают')
];

// Вход

const loginRules = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Введите корректный email')
        .bail()
        .customSanitizer(value => value.toLowerCase()),

    body('password')
        .isString()
        .bail()
        .notEmpty()
        .withMessage('Введите пароль')
];

// Проверка ID

const idRules = [
    param('id')
        .isInt({ min: 1, max: 2147483647 })
        .withMessage('Некорректный идентификатор')
];

function checkId(req, res, next) {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).render('error', {
            title: 'Некорректный ID',
            message: 'Проверьте адрес страницы'
        });
    }

    next();
}

// Проверка данных тренера

const trainerRules = [
    body('name')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Имя тренера должно содержать от 2 до 100 символов'),

    body('specialization')
        .trim()
        .isLength({ min: 2, max: 100 })
        .withMessage('Введите специализацию тренера'),

    body('experienceYears')
        .isInt({ min: 0, max: 60 })
        .withMessage('Опыт работы должен быть от 0 до 60 лет'),

    body('hourlyRate')
        .isFloat({ min: 0, max: 100000 })
        .withMessage('Стоимость должна быть от 0 до 100000 лей')
];

// Проверка данных тренировки

const workoutRules = [
    body('title')
        .trim()
        .isLength({ min: 2, max: 120 })
        .withMessage('Название должно содержать от 2 до 120 символов'),

    body('type')
        .isIn(['yoga', 'strength', 'cardio', 'pilates'])
        .withMessage('Выберите тип тренировки'),

    body('level')
        .isIn(['beginner', 'intermediate', 'advanced'])
        .withMessage('Выберите уровень сложности'),

    body('durationMinutes')
        .isInt({ min: 10, max: 240 })
        .withMessage('Продолжительность должна быть от 10 до 240 минут'),

    body('trainerId')
        .isInt({ min: 1, max: 2147483647 })
        .withMessage('Выберите тренера')
        .bail()
        .custom(async value => {

            const { Trainer } = require('../models');

            const trainer = await Trainer.findByPk(value);

            if (!trainer) {
                throw new Error('Выбранный тренер не существует');
            }

            return true;
        })
];

module.exports = {
    registerRules,
    loginRules,
    idRules,
    checkId,
    trainerRules,
    workoutRules
};