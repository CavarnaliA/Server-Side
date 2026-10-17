const express = require('express');

const path = require('path');

const courseRoutes = require('./routes/courseRoutes');

const logger = require('./middleware/logger');


const app = express();

app.set('view engine', 'ejs');

app.set(
    'views',
    path.join(__dirname, 'views')
);


app.use(logger);


app.use(
    express.urlencoded({
        extended: true
    })
);


app.use(
    express.static(
        path.join(__dirname, 'public')
    )
);


app.get('/', (req, res) => {
    res.redirect('/courses');
});


app.use('/courses', courseRoutes);


app.use((req, res) => {
    res.status(404).render('404', {
        message: 'Страница не найдена',
        url: req.originalUrl
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).render('error', {
        message: 'Внутренняя ошибка приложения'
    });
});


const PORT = 3000;

app.listen(PORT, () => {
    console.log(
        `Server started: http://localhost:${PORT}`
    );
});