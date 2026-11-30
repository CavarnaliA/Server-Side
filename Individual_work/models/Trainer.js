const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Trainer = sequelize.define('Trainer', {

    // Номер тренера
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    // Имя тренера
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Специализация
    specialization: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Опыт работы в годах
    experienceYears: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 0,
            max: 60
        }
    },

    // Стоимость занятия
    hourlyRate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    }
});

module.exports = Trainer;