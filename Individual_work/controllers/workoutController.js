const { Op } = require('sequelize');
const { Workout, Trainer } = require('../models');
const { validationResult } = require('express-validator');

// Получение данных из формы

function getWorkoutData(req) {
    return {
        title: req.body.title,
        type: req.body.type,
        level: req.body.level,
        durationMinutes: req.body.durationMinutes,
        trainerId: req.body.trainerId
    };
}

// Получение тренировок, поиск, фильтрация и сортировка

async function getAllWorkouts(req, res, next) {
    try {

        const search = typeof req.query.search === 'string'
            ? req.query.search.trim()
            : '';

        const type = req.query.type || '';
        const level = req.query.level || '';

        const sort = req.query.sort === 'DESC'
            ? 'DESC'
            : 'ASC';

        const where = {};

        // Поиск по названию

        if (search) {
            where.title = {
                [Op.iLike]: `%${search}%`
            };
        }

        // Фильтрация по типу

        if (['yoga', 'strength', 'cardio', 'pilates'].includes(type)) {
            where.type = type;
        }

        // Фильтрация по сложности

        if (['beginner', 'intermediate', 'advanced'].includes(level)) {
            where.level = level;
        }

        const workouts = await Workout.findAll({

            where: where,

            include: [{
                model: Trainer,
                as: 'trainer'
            }],

            order: [['title', sort]]

        });

        res.render('workouts/index', {
            workouts,
            filters: {
                search,
                type,
                level,
                sort
            }
        });

    } catch (error) {
        next(error);
    }
}

// Просмотр одной тренировки

async function getWorkout(req, res, next) {
    try {

        const workout = await Workout.findByPk(req.params.id, {
            include: [{
                model: Trainer,
                as: 'trainer'
            }]
        });

        if (!workout) {
            return res.status(404).render('404');
        }

        res.render('workouts/detail', {
            workout
        });

    } catch (error) {
        next(error);
    }
}

// Открытие формы добавления

async function showCreateForm(req, res, next) {
    try {

        const trainers = await Trainer.findAll({
            order: [['name', 'ASC']]
        });

        res.render('workouts/form', {
            workout: {},
            trainers,
            errors: [],
            editing: false
        });

    } catch (error) {
        next(error);
    }
}

// Добавление тренировки

async function createWorkout(req, res, next) {
    try {

        const errors = validationResult(req);
        const data = getWorkoutData(req);

        if (!errors.isEmpty()) {

            const trainers = await Trainer.findAll({
                order: [['name', 'ASC']]
            });

            return res.status(400).render('workouts/form', {
                workout: data,
                trainers,
                errors: errors.array().map(error => error.msg),
                editing: false
            });

        }

        const workout = await Workout.create(data);

        // Отправка уведомления через Socket.IO

        const io = req.app.get('io');

        io.emit('newWorkout', {
            title: workout.title,
            admin: req.session.user.name,
            createdAt: new Date().toLocaleString('ru-RU')
        });

        res.redirect('/workouts/' + workout.id);

    } catch (error) {
        next(error);
    }
}

// Открытие формы редактирования

async function showEditForm(req, res, next) {
    try {

        const workout = await Workout.findByPk(req.params.id);

        if (!workout) {
            return res.status(404).render('404');
        }

        const trainers = await Trainer.findAll({
            order: [['name', 'ASC']]
        });

        res.render('workouts/form', {
            workout,
            trainers,
            errors: [],
            editing: true
        });

    } catch (error) {
        next(error);
    }
}

// Редактирование тренировки

async function updateWorkout(req, res, next) {
    try {

        const workout = await Workout.findByPk(req.params.id);

        if (!workout) {
            return res.status(404).render('404');
        }

        const errors = validationResult(req);
        const data = getWorkoutData(req);

        if (!errors.isEmpty()) {

            const trainers = await Trainer.findAll({
                order: [['name', 'ASC']]
            });

            return res.status(400).render('workouts/form', {
                workout: {
                    id: workout.id,
                    ...data
                },
                trainers,
                errors: errors.array().map(error => error.msg),
                editing: true
            });

        }

        await workout.update(data);

        res.redirect('/workouts/' + workout.id);

    } catch (error) {
        next(error);
    }
}

// Удаление тренировки

async function deleteWorkout(req, res, next) {
    try {

        const workout = await Workout.findByPk(req.params.id);

        if (!workout) {
            return res.status(404).render('404');
        }

        await workout.destroy();

        res.redirect('/workouts');

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllWorkouts,
    getWorkout,
    showCreateForm,
    createWorkout,
    showEditForm,
    updateWorkout,
    deleteWorkout
};