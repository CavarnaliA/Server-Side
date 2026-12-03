const Teacher = require('./Teacher');
const Course = require('./Course');
const User = require('./User');

Teacher.hasMany(Course, {
    foreignKey: 'teacherId'
});

Course.belongsTo(Teacher, {
    foreignKey: 'teacherId'
});

module.exports = {
    Teacher,
    Course,
    User
};