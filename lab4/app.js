require('dotenv').config();

const express = require('express');

const sequelize =
    require('./config/database');

require('./models');

const courseRoutes =
    require('./routes/courseRoutes');

const teacherRoutes =
    require('./routes/teacherRoutes');

const courseController =
    require('./controllers/courseController');

const logger =
    require('./middleware/logger');

const app = express();


app.set('view engine', 'ejs');
app.set('views', './views');


app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(
    express.static('public')
);


app.use(logger);


app.get('/', (req, res) => {
    res.redirect('/courses');
});


app.get(
    '/statistics',
    courseController.getStatistics
);


app.use(
    '/courses',
    courseRoutes
);

app.use(
    '/teachers',
    teacherRoutes
);


app.use((req, res) => {
    res.status(404).render('404', {
        message: 'Страница не найдена',
        url: req.originalUrl
    });
});


app.use((error, req, res, next) => {
    console.error(error);

    res.status(500).render('error', {
        message:
            'Произошла внутренняя ошибка приложения'
    });
});


const PORT =
    process.env.PORT || 3000;


async function startServer() {
    try {
        await sequelize.authenticate();

        console.log(
            'Database connection established'
        );

        await sequelize.sync();

        app.listen(PORT, () => {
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