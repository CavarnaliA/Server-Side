const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Teacher = sequelize.define('Teacher', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Имя преподавателя обязательно'
            },
            isLettersOnly(value) {
                if (!/^[\p{L}\s]+$/u.test(value)) {
                    throw new Error(
                        'Имя преподавателя должно содержать только буквы'
                    );
                }
            }
        }
    },

    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },

    department: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Кафедра обязательна'
            },
            isLettersOnly(value) {
                if (!/^[\p{L}\s]+$/u.test(value)) {
                    throw new Error(
                        'Кафедра должна содержать только буквы'
                    );
                }
            }
        }
    },

    academicDegree: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: {
                msg: 'Учёная степень обязательна'
            },
            isLettersOnly(value) {
                if (!/^[\p{L}\s]+$/u.test(value)) {
                    throw new Error(
                        'Учёная степень должна содержать только буквы'
                    );
                }
            }
        }
    }
});

module.exports = Teacher;