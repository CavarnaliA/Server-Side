const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {

    // Номер пользователя
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    // Имя
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Электронная почта
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    // Хеш пароля
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // Роль пользователя
    role: {
        type: DataTypes.ENUM('user', 'admin'),
        defaultValue: 'user',
        allowNull: false
    },

    // Дата последнего входа
    lastLogin: {
        type: DataTypes.DATE,
        allowNull: true
    }
});

module.exports = User;