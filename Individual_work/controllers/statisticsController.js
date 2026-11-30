const { fn, col } = require('sequelize');
const { Workout, Trainer } = require('../models');

async function getStatistics(req, res, next) {

    try {

        // Общее количество тренировок

        const totalWorkouts = await Workout.count();

        // Общее количество тренеров

        const totalTrainers = await Trainer.count();

        // Распределение тренировок по типам

        const distribution = await Workout.findAll({
            attributes: [
                'type',
                [fn('COUNT', col('id')), 'count']
            ],
            group: ['type'],
            raw: true
        });

        // Общая продолжительность тренировок

        const totalDuration = await Workout.sum('durationMinutes') || 0;

        // Самая продолжительная тренировка

        const longestWorkout = await Workout.findOne({
            order: [['durationMinutes', 'DESC']]
        });

        const averageDuration = totalWorkouts > 0
            ? Math.round(totalDuration / totalWorkouts)
            : 0;

        res.render('statistics', {
            totalWorkouts,
            totalTrainers,
            distribution,
            totalDuration,
            longestWorkout,
            averageDuration
        });

    } catch (error) {

        next(error);

    }
}

module.exports = {
    getStatistics
};