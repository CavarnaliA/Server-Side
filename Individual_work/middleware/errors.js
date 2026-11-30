const {
    UniqueConstraintError,
    ForeignKeyConstraintError,
    ValidationError
} = require('sequelize');


// Обработка несуществующих страниц

function notFound(req, res) {

    res.status(404).render('404');

}


// Централизованная обработка ошибок

function errorHandler(error, req, res, next) {

    console.error(error.message);

    if (res.headersSent) {
        return next(error);
    }

    if (
        error instanceof UniqueConstraintError ||
        error instanceof ForeignKeyConstraintError
    ) {

        return res.status(409).render('error', {
            title: 'Конфликт данных',
            message: 'Невозможно выполнить операцию с данными'
        });

    }

    if (error instanceof ValidationError) {

        return res.status(400).render('error', {
            title: 'Некорректные данные',
            message: 'Проверьте введённую информацию'
        });

    }

    res.status(500).render('error', {
        title: '500 — Ошибка сервера',
        message: 'Произошла внутренняя ошибка сервера'
    });

}


module.exports = {
    notFound,
    errorHandler
};