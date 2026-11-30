const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Workout = sequelize.define('Workout', {

    // Номер тренировки
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    // Название тренировки
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Тип тренировки
    type: {
        type: DataTypes.ENUM(
            'yoga',
            'strength',
            'cardio',
            'pilates'
        ),
        allowNull: false
    },

    // Уровень сложности
    level: {
        type: DataTypes.ENUM(
            'beginner',
            'intermediate',
            'advanced'
        ),
        allowNull: false
    },

    // Продолжительность в минутах
    durationMinutes: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 10,
            max: 240
        }
    },

    // Номер тренера
    trainerId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = Workout;