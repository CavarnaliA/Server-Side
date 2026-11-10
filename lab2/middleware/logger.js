const logger = (req, res, next) => {
    const currentDateTime = new Date()
        .toLocaleString('ru-RU')
        .replace(',', '');

    console.log(
        `${req.method} | ${req.originalUrl} | ${currentDateTime}`
    );

    next();
};

module.exports = logger;