function logger(req, res, next) {
    const now = new Date();

    const date = now.toLocaleDateString('ru-RU');

    const time = now.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
    });

    console.log(
        `${req.method} | ${req.originalUrl} | ${date} ${time}`
    );

    next();
}

module.exports = logger;