
const { Op } = require('sequelize');
const { validationResult } = require('express-validator');
const { Teacher, Course } = require('../models');

function checkId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        const error = new Error('Преподаватель не найден');
        error.status = 404;
        next(error);
        return null;
    }

    return id;
}

function logAdminAction(req, action, id) {
    const date = new Date().toLocaleString('ru-RU');

    console.log(
        `${date} | ADMIN ACTION | ${req.session.user.email} | ${action} TEACHER | Teacher ID: ${id}`
    );
}

async function getAllTeachers(req, res, next) {
    try {
        const teachers = await Teacher.findAll({
            include: [{ model: Course }],
            order: [['id', 'ASC']]
        });

        res.render('teachers/index', {
            teachers,
            message: null
        });
    } catch (error) {
        next(error);
    }
}

async function getTeacherById(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const teacher = await Teacher.findByPk(id, {
            include: [{ model: Course }]
        });

        if (!teacher) {
            const error = new Error('Преподаватель не найден');
            error.status = 404;
            return next(error);
        }

        res.render('teachers/details', { teacher });
    } catch (error) {
        next(error);
    }
}

function showCreateForm(req, res) {
    res.render('teachers/create', {
        errors: [],
        formData: {}
    });
}

async function createTeacher(req, res, next) {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('teachers/create', {
                errors: errors.array().map(error => error.msg),
                formData: req.body
            });
        }

        const { name, email, department, academicDegree } = req.body;

        const existing = await Teacher.findOne({
            where: { email }
        });

        if (existing) {
            return res.status(409).render('teachers/create', {
                errors: ['Преподаватель с таким email уже существует'],
                formData: req.body
            });
        }

        const teacher = await Teacher.create({
            name,
            email,
            department,
            academicDegree
        });

        logAdminAction(req, 'CREATE', teacher.id);

        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
}

async function showEditForm(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const teacher = await Teacher.findByPk(id);

        if (!teacher) {
            const error = new Error('Преподаватель не найден');
            error.status = 404;
            return next(error);
        }

        res.render('teachers/edit', {
            teacher,
            errors: [],
            formData: teacher
        });
    } catch (error) {
        next(error);
    }
}

async function updateTeacher(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const teacher = await Teacher.findByPk(id);

        if (!teacher) {
            const error = new Error('Преподаватель не найден');
            error.status = 404;
            return next(error);
        }

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(400).render('teachers/edit', {
                teacher,
                errors: errors.array().map(error => error.msg),
                formData: req.body
            });
        }

        const { name, email, department, academicDegree } = req.body;

        const existing = await Teacher.findOne({
            where: {
                email,
                id: { [Op.ne]: id }
            }
        });

        if (existing) {
            return res.status(409).render('teachers/edit', {
                teacher,
                errors: ['Преподаватель с таким email уже существует'],
                formData: req.body
            });
        }

        await teacher.update({
            name,
            email,
            department,
            academicDegree
        });

        logAdminAction(req, 'UPDATE', teacher.id);

        res.redirect(`/teachers/${teacher.id}`);
    } catch (error) {
        next(error);
    }
}

async function deleteTeacher(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const teacher = await Teacher.findByPk(id);

        if (!teacher) {
            const error = new Error('Преподаватель не найден');
            error.status = 404;
            return next(error);
        }

        const courseCount = await Course.count({
            where: { teacherId: id }
        });

        if (courseCount > 0) {
            const teachers = await Teacher.findAll({
                include: [{ model: Course }],
                order: [['id', 'ASC']]
            });

            return res.status(400).render('teachers/index', {
                teachers,
                message: 'Невозможно удалить преподавателя, у которого есть курсы'
            });
        }

        await teacher.destroy();

        logAdminAction(req, 'DELETE', id);

        res.redirect('/teachers');
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllTeachers,
    getTeacherById,
    showCreateForm,
    createTeacher,
    showEditForm,
    updateTeacher,
    deleteTeacher
};
