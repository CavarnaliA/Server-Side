const { Trainer, Workout } = require('../models');
const { validationResult } = require('express-validator');

// Получение данных из формы

function getTrainerData(req) {
    return {
        name: req.body.name,
        specialization: req.body.specialization,
        experienceYears: req.body.experienceYears,
        hourlyRate: req.body.hourlyRate
    };
}

// Получение списка тренеров

async function getAllTrainers(req, res, next) {
    try {

        const trainers = await Trainer.findAll({
            order: [['name', 'ASC']]
        });

        res.render('trainers/index', {
            trainers
        });

    } catch (error) {
        next(error);
    }
}

// Просмотр одного тренера

async function getTrainer(req, res, next) {
    try {

        const trainer = await Trainer.findByPk(req.params.id, {
            include: [{
                model: Workout,
                as: 'workouts'
            }]
        });

        if (!trainer) {
            return res.status(404).render('404');
        }

        res.render('trainers/detail', {
            trainer
        });

    } catch (error) {
        next(error);
    }
}

// Открытие формы добавления

function showCreateForm(req, res) {

    res.render('trainers/form', {
        trainer: {},
        errors: [],
        editing: false
    });

}

// Добавление тренера

async function createTrainer(req, res, next) {
    try {

        const errors = validationResult(req);
        const data = getTrainerData(req);

        if (!errors.isEmpty()) {

            return res.status(400).render('trainers/form', {
                trainer: data,
                errors: errors.array().map(error => error.msg),
                editing: false
            });

        }

        await Trainer.create(data);

        res.redirect('/trainers');

    } catch (error) {
        next(error);
    }
}

// Открытие формы редактирования

async function showEditForm(req, res, next) {
    try {

        const trainer = await Trainer.findByPk(req.params.id);

        if (!trainer) {
            return res.status(404).render('404');
        }

        res.render('trainers/form', {
            trainer,
            errors: [],
            editing: true
        });

    } catch (error) {
        next(error);
    }
}

// Редактирование тренера

async function updateTrainer(req, res, next) {
    try {

        const trainer = await Trainer.findByPk(req.params.id);

        if (!trainer) {
            return res.status(404).render('404');
        }

        const errors = validationResult(req);
        const data = getTrainerData(req);

        if (!errors.isEmpty()) {

            return res.status(400).render('trainers/form', {
                trainer: {
                    id: trainer.id,
                    ...data
                },
                errors: errors.array().map(error => error.msg),
                editing: true
            });

        }

        await trainer.update(data);

        res.redirect('/trainers/' + trainer.id);

    } catch (error) {
        next(error);
    }
}

// Удаление тренера

async function deleteTrainer(req, res, next) {
    try {

        const trainer = await Trainer.findByPk(req.params.id);

        if (!trainer) {
            return res.status(404).render('404');
        }

        const workoutsCount = await Workout.count({
            where: {
                trainerId: trainer.id
            }
        });

        if (workoutsCount > 0) {

            return res.status(409).render('error', {
                title: 'Невозможно удалить тренера',
                message: 'Сначала удалите связанные тренировки или назначьте им другого тренера'
            });

        }

        await trainer.destroy();

        res.redirect('/trainers');

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllTrainers,
    getTrainer,
    showCreateForm,
    createTrainer,
    showEditForm,
    updateTrainer,
    deleteTrainer
};