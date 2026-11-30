require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');
const http = require('http');
const session = require('express-session');
const morgan = require('morgan');
const { Server } = require('socket.io');

const { sequelize } = require('./models');

// Подключение маршрутов

const trainerRoutes = require('./routes/trainerRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const authRoutes = require('./routes/authRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');

// Обработчики ошибок

const {
    notFound,
    errorHandler
} = require('./middleware/errors');


// Создание приложения

const app = express();

const PORT = Number(process.env.PORT || 3000);


// Создание HTTP-сервера и Socket.IO

const server = http.createServer(app);

const io = new Server(server);

app.set('io', io);


// Логирование запросов

const logsDirectory = path.join(__dirname, 'logs');

fs.mkdirSync(logsDirectory, {
    recursive: true
});

const logStream = fs.createWriteStream(
    path.join(logsDirectory, 'access.log'),
    {
        flags: 'a'
    }
);

const logFormat =
    ':method :url | :status | :response-time ms';

// Вывод логов в терминал

app.use(morgan(logFormat));

// Сохранение логов в файл

app.use(morgan(logFormat, {
    stream: logStream
}));


// Настройка EJS

app.set('view engine', 'ejs');

app.set('views', path.join(__dirname, 'views'));


// Подключение CSS и JavaScript

app.use(express.static(
    path.join(__dirname, 'public')
));


// Получение данных из HTML-форм

app.use(express.urlencoded({
    extended: false
}));


// Настройка сессий

app.use(session({

    name: 'fitclub.sid',

    secret: process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000
    }

}));


// Передача текущего пользователя в EJS

app.use((req, res, next) => {

    res.locals.currentUser = req.session.user || null;

    next();

});


// Русские названия типов тренировок

app.locals.workoutTypes = {
    yoga: 'Йога',
    strength: 'Силовая',
    cardio: 'Кардио',
    pilates: 'Пилатес'
};


// Русские названия уровней сложности

app.locals.workoutLevels = {
    beginner: 'Начальный',
    intermediate: 'Средний',
    advanced: 'Продвинутый'
};


// Главная страница

app.get('/', (req, res) => {

    res.render('home');

});


// Подключение маршрутов

app.use('/', authRoutes);

app.use('/trainers', trainerRoutes);

app.use('/workouts', workoutRoutes);

app.use('/statistics', statisticsRoutes);


// Обработка ошибок

app.use(notFound);

app.use(errorHandler);


// Запуск сервера

async function start() {

    try {

        await sequelize.authenticate();

        console.log('Подключение к PostgreSQL успешно');

        await sequelize.sync();

        console.log('Таблицы базы данных готовы');

        server.listen(PORT, () => {

            console.log(
                `Сервер запущен: http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error('Ошибка запуска:', error);

    }

}

start();