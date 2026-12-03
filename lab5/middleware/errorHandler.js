
const {
    UniqueConstraintError,
    ValidationError
} = require('sequelize');

function errorHandler(error, req, res, next) {
    console.error('Application error:', error);

    let status = error.status || 500;
    let message = 'Внутренняя ошибка сервера';

    if (error instanceof UniqueConstraintError) {
        status = 409;
        message = 'Запись с таким email уже существует';

    } else if (error instanceof ValidationError) {
        status = 400;
        message = 'Некорректные данные';

    } else if (status === 404) {
        message = 'Страница или запись не найдена';

    } else if (status === 403) {
        message = 'Доступ запрещён';

    } else if (status === 401) {
        message = 'Необходимо выполнить вход';

    } else if (status === 400) {
        message = 'Некорректные данные';

    } else if (status === 409) {
        message = 'Конфликт данных';
    }

    if (status === 404) {
        return res.status(404).render('404', {
            message,
            url: req.originalUrl
        });
    }

    if (status === 403) {
        return res.status(403).render('403');
    }

    res.status(status).render('error', {
        message
    });
}

module.exports = errorHandler;
