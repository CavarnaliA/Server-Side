
const { body } = require('express-validator');

// Проверка регистрации
const registerValidation = [
    body('name')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Имя должно содержать минимум 2 символа'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('Введите корректный email')
        .normalizeEmail(),

    body('password')
        .isLength({ min: 6 })
        .withMessage('Пароль должен содержать минимум 6 символов'),

    body('confirmPassword')
        .custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Пароли не совпадают');
            }
            return true;
        })
];

// Проверка входа
const loginValidation = [
    body('email')
        .trim()
        .isEmail()
        .withMessage('Введите корректный email')
        .normalizeEmail(),

    body('password')
        .notEmpty()
        .withMessage('Введите пароль')
];

// Проверка преподавателя
const teacherValidation = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Имя обязательно')
        .matches(/^[\p{L}\s]+$/u)
        .withMessage('Имя должно содержать только буквы'),

    body('email')
        .trim()
        .isEmail()
        .withMessage('Введите корректный email')
        .normalizeEmail(),

    body('department')
        .trim()
        .notEmpty()
        .withMessage('Кафедра обязательна')
        .matches(/^[\p{L}\s]+$/u)
        .withMessage('Кафедра должна содержать только буквы'),

    body('academicDegree')
        .trim()
        .notEmpty()
        .withMessage('Учёная степень обязательна')
        .matches(/^[\p{L}\s]+$/u)
        .withMessage('Учёная степень должна содержать только буквы')
];

// Проверка курса
const courseValidation = [
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Название курса обязательно'),

    body('credits')
        .isInt({ min: 1 })
        .withMessage('Кредиты должны быть положительным целым числом'),

    body('semester')
        .isInt({ min: 1, max: 8 })
        .withMessage('Семестр должен быть от 1 до 8'),

    body('description')
        .trim()
        .notEmpty()
        .withMessage('Описание обязательно'),

    body('teacherId')
        .isInt({ min: 1 })
        .withMessage('Выберите преподавателя')
];

module.exports = {
    registerValidation,
    loginValidation,
    teacherValidation,
    courseValidation
};
