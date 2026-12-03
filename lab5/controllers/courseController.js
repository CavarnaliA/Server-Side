
const { Op, fn, col } = require('sequelize');
const { validationResult } = require('express-validator');
const { Course, Teacher } = require('../models');

// Проверка ID курса
function checkId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
        const error = new Error('Курс не найден');
        error.status = 404;
        next(error);
        return null;
    }

    return id;
}

// Журнал действий администратора
function logAdminAction(req, action, id) {
    const date = new Date().toLocaleString('ru-RU');

    console.log(
        `${date} | ADMIN ACTION | ${req.session.user.email} | ${action} COURSE | Course ID: ${id}`
    );
}

// Получить все курсы, поиск и фильтры
async function getAllCourses(req, res, next) {
    try {
        const search = req.query.search || '';
        const teacherId = req.query.teacherId || '';
        const semester = req.query.semester || '';

        const where = {};

        if (search.trim()) {
            where.title = {
                [Op.iLike]: `%${search.trim()}%`
            };
        }

        if (teacherId && Number.isInteger(Number(teacherId))) {
            where.teacherId = Number(teacherId);
        }

        if (semester && Number.isInteger(Number(semester))) {
            where.semester = Number(semester);
        }

        const courses = await Course.findAll({
            where,
            include: [{ model: Teacher }],
            order: [['id', 'ASC']]
        });

        const teachers = await Teacher.findAll({
            order: [['name', 'ASC']]
        });

        res.render('courses/index', {
            courses,
            teachers,
            search,
            teacherId,
            semester,
            filters: { search, teacherId, semester }
        });
    } catch (error) {
        next(error);
    }
}

// Просмотр одного курса
async function getCourseById(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const course = await Course.findByPk(id, {
            include: [{ model: Teacher }]
        });

        if (!course) {
            const error = new Error('Курс не найден');
            error.status = 404;
            return next(error);
        }

        res.render('courses/details', { course });
    } catch (error) {
        next(error);
    }
}

// Показать форму добавления курса
async function showCreateForm(req, res, next) {
    try {
        const teachers = await Teacher.findAll({
            order: [['name', 'ASC']]
        });

        res.render('courses/create', {
            teachers,
            errors: [],
            formData: {}
        });
    } catch (error) {
        next(error);
    }
}

// Создать новый курс
async function createCourse(req, res, next) {
    try {
        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            const teachers = await Teacher.findAll();

            return res.status(400).render('courses/create', {
                teachers,
                errors: errors.array().map(error => error.msg),
                formData: req.body
            });
        }

        const {
            title,
            credits,
            semester,
            description,
            teacherId
        } = req.body;

        const teacher = await Teacher.findByPk(teacherId);

        if (!teacher) {
            const teachers = await Teacher.findAll();

            return res.status(400).render('courses/create', {
                teachers,
                errors: ['Выбранный преподаватель не существует'],
                formData: req.body
            });
        }

        const course = await Course.create({
            title,
            credits: Number(credits),
            semester: Number(semester),
            description,
            teacherId: teacher.id
        });

        logAdminAction(req, 'CREATE', course.id);

        // Отправка уведомления всем открытым клиентам
        const io = req.app.get('io');

        io.emit('courseCreated', {
            title: course.title,
            teacherName: teacher.name,
            createdAt: new Date().toLocaleString('ru-RU')
        });

        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
}

// Показать форму редактирования курса
async function showEditForm(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const course = await Course.findByPk(id);

        if (!course) {
            const error = new Error('Курс не найден');
            error.status = 404;
            return next(error);
        }

        const teachers = await Teacher.findAll();

        res.render('courses/edit', {
            course,
            teachers,
            errors: [],
            formData: course
        });
    } catch (error) {
        next(error);
    }
}

// Сохранить изменения курса
async function updateCourse(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const course = await Course.findByPk(id);

        if (!course) {
            const error = new Error('Курс не найден');
            error.status = 404;
            return next(error);
        }

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            const teachers = await Teacher.findAll();

            return res.status(400).render('courses/edit', {
                course,
                teachers,
                errors: errors.array().map(error => error.msg),
                formData: req.body
            });
        }

        const {
            title,
            credits,
            semester,
            description,
            teacherId
        } = req.body;

        const teacher = await Teacher.findByPk(teacherId);

        if (!teacher) {
            const teachers = await Teacher.findAll();

            return res.status(400).render('courses/edit', {
                course,
                teachers,
                errors: ['Выбранный преподаватель не существует'],
                formData: req.body
            });
        }

        await course.update({
            title,
            credits: Number(credits),
            semester: Number(semester),
            description,
            teacherId: teacher.id
        });

        logAdminAction(req, 'UPDATE', id);

        res.redirect(`/courses/${id}`);
    } catch (error) {
        next(error);
    }
}

// Удалить курс
async function deleteCourse(req, res, next) {
    try {
        const id = checkId(req, res, next);
        if (id === null) return;

        const course = await Course.findByPk(id);

        if (!course) {
            const error = new Error('Курс не найден');
            error.status = 404;
            return next(error);
        }

        await course.destroy();

        logAdminAction(req, 'DELETE', id);

        res.redirect('/courses');
    } catch (error) {
        next(error);
    }
}

// Статистика курсов и преподавателей
async function getStatistics(req, res, next) {
    try {
        const totalTeachers = await Teacher.count();
        const totalCourses = await Course.count();

        const coursesBySemester = await Course.findAll({
            attributes: [
                'semester',
                [fn('COUNT', col('id')), 'count']
            ],
            group: ['semester'],
            order: [['semester', 'ASC']],
            raw: true
        });

        const teachers = await Teacher.findAll({
            include: [{ model: Course }],
            order: [['id', 'ASC']]
        });

        const teacherStatistics = teachers.map(teacher => ({
            id: teacher.id,
            name: teacher.name,
            courseCount: teacher.Courses.length
        }));

        const teachersWithCourses = teacherStatistics.filter(
            teacher => teacher.courseCount > 0
        );

        const topTeacher = teachersWithCourses.length
            ? [...teachersWithCourses].sort(
                (a, b) => b.courseCount - a.courseCount
            )[0]
            : null;

        res.render('statistics', {
            totalTeachers,
            totalCourses,
            coursesBySemester,
            teacherStatistics,
            topTeacher
        });
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getAllCourses,
    getCourseById,
    showCreateForm,
    createCourse,
    showEditForm,
    updateCourse,
    deleteCourse,
    getStatistics
};
