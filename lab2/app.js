const express = require('express');

const bookRoutes = require('./routes/bookRoutes');
const authorRoutes = require('./routes/authorRoutes');

const logger = require('./middleware/logger');

const {
    getStatistics
} = require('./controllers/bookController');

const app = express();

const PORT = 3000;


// Чтобы сервер понимал JSON
app.use(express.json());


// Logger
app.use(logger);


// Маршруты книг
app.use('/api/books', bookRoutes);


// Маршруты авторов
app.use('/api/authors', authorRoutes);


// Статистика
app.get('/api/statistics', getStatistics);


// Неизвестный маршрут
app.use((req, res) => {
    res.status(404).json({
        error: 'Route not found'
    });
});


// Запуск сервера
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});