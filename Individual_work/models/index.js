// Подключение к базе данных
const sequelize = require('../config/database');

// Подключение моделей
const User = require('./User');
const Trainer = require('./Trainer');
const Workout = require('./Workout');

// Один тренер может проводить много тренировок
Trainer.hasMany(Workout, {
    foreignKey: 'trainerId',
    as: 'workouts',
    onDelete: 'RESTRICT'
});

// Каждая тренировка принадлежит одному тренеру
Workout.belongsTo(Trainer, {
    foreignKey: 'trainerId',
    as: 'trainer'
});

// Экспорт подключения и всех моделей
module.exports = {
    sequelize,
    User,
    Trainer,
    Workout
};