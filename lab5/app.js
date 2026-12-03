
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { Server } = require('socket.io');

const sequelize = require('./config/database');
require('./models');

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const courseController = require('./controllers/courseController');

const { isAuthenticated } = require('./middleware/auth');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Создаём HTTP-сервер для Express и Socket.IO
const server = http.createServer(app);
const io = new Server(server);

// Контроллеры смогут использовать Socket.IO
app.set('io', io);

// Настройка EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Обработка данных форм и статических файлов
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Логирование HTTP-запросов в терминал
app.use(morgan('dev'));

// Создание папки logs
const logsPath = path.join(__dirname, 'logs');

if (!fs.existsSync(logsPath)) {
    fs.mkdirSync(logsPath, { recursive: true });
}

// Файл для сохранения запросов
const logStream = fs.createWriteStream(
    path.join(logsPath, 'requests.log'),
    { flags: 'a' }
);

morgan.token('local-date', () => {
    return new Date().toLocaleString('ru-RU');
});

app.use(morgan(
    ':method :url | :status | :response-time ms | :local-date',
    { stream: logStream }
));

// Настройка сессий
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60,
        httpOnly: true,
        sameSite: 'lax'
    }
}));

// Передаём данные пользователя во все EJS-страницы
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

// Главная страница
app.get('/', (req, res) => {
    res.redirect('/courses');
});

// Регистрация, вход, выход, профиль
app.use('/', authRoutes);

// Статистика доступна вошедшим пользователям
app.get(
    '/statistics',
    isAuthenticated,
    courseController.getStatistics
);

// Курсы и преподаватели
app.use('/courses', courseRoutes);
app.use('/teachers', teacherRoutes);

// Обработка ошибок — обязательно после маршрутов
app.use(notFound);
app.use(errorHandler);

// Socket.IO
io.on('connection', socket => {
    console.log('WebSocket client connected:', socket.id);

    socket.on('disconnect', () => {
        console.log('WebSocket client disconnected:', socket.id);
    });
});

// Запуск приложения
const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        await sequelize.authenticate();

        console.log('Database connection established');

        await sequelize.sync();

        console.log('Database synchronized');

        server.listen(PORT, () => {
            console.log(
                `Server started on http://localhost:${PORT}`
            );
        });
    } catch (error) {
        console.error(
            'Database connection error:',
            error.message
        );
    }
}

startServer();
