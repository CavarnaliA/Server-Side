function logger(req, res, next) {
    const currentDateTime =
        new Date().toLocaleString('ru-RU');

    console.log(
        `${req.method} | ${req.originalUrl} | ${currentDateTime}`
    );

    next();
}

module.exports = logger;