const { Op } = require('sequelize');

const sequelize =
    require('../config/database');

const {
    Course,
    Teacher
} = require('../models');


function validId(id) {
    const number = Number(id);

    return Number.isInteger(number) && number > 0;
}


exports.getAllCourses = async (req, res) => {
    try {
        const {
            search = '',
            teacherId = '',
            semester = ''
        } = req.query;

        const where = {};

        if (search.trim()) {
            where.title = {
                [Op.iLike]: `%${search.trim()}%`
            };
        }

        if (teacherId) {
            where.teacherId = Number(teacherId);
        }

        if (semester) {
            where.semester = Number(semester);
        }

        const courses = await Course.findAll({
            where,

            include: [
                {
                    model: Teacher
                }
            ],

            order: [
                ['id', 'ASC']
            ]
        });

        const teachers = await Teacher.findAll({
            order: [
                ['name', 'ASC']
            ]
        });

        res.render('courses/index', {
            courses,
            teachers,
            search,
            teacherId,
            semester
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке курсов'
        });
    }
};


exports.getCourseById = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        const course = await Course.findByPk(
            req.params.id,
            {
                include: [
                    {
                        model: Teacher
                    }
                ]
            }
        );

        if (!course) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        res.render('courses/details', {
            course
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке курса'
        });
    }
};


exports.showCreateForm = async (req, res) => {
    try {
        const teachers = await Teacher.findAll({
            order: [
                ['name', 'ASC']
            ]
        });

        res.render('courses/create', {
            teachers,
            course: {},
            errors: []
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке формы'
        });
    }
};


exports.createCourse = async (req, res) => {
    try {
        const teachers = await Teacher.findAll({
            order: [
                ['name', 'ASC']
            ]
        });

        if (
            req.validationErrors &&
            req.validationErrors.length > 0
        ) {
            return res.status(400).render(
                'courses/create',
                {
                    teachers,
                    course: req.body,
                    errors: req.validationErrors
                }
            );
        }

        const teacher = await Teacher.findByPk(
            req.body.teacherId
        );

        if (!teacher) {
            return res.status(400).render(
                'courses/create',
                {
                    teachers,
                    course: req.body,
                    errors: [
                        'Выбранный преподаватель не существует'
                    ]
                }
            );
        }

        await Course.create({
            title: req.body.title.trim(),
            credits: Number(req.body.credits),
            semester: Number(req.body.semester),
            description: req.body.description.trim(),
            teacherId: Number(req.body.teacherId)
        });

        res.redirect('/courses');

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при добавлении курса'
        });
    }
};


exports.showEditForm = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        const course = await Course.findByPk(
            req.params.id
        );

        if (!course) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        const teachers = await Teacher.findAll({
            order: [
                ['name', 'ASC']
            ]
        });

        res.render('courses/edit', {
            course,
            teachers,
            errors: []
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке формы'
        });
    }
};


exports.updateCourse = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        const course = await Course.findByPk(
            req.params.id
        );

        if (!course) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        const teachers = await Teacher.findAll({
            order: [
                ['name', 'ASC']
            ]
        });

        if (
            req.validationErrors &&
            req.validationErrors.length > 0
        ) {
            return res.status(400).render(
                'courses/edit',
                {
                    course: {
                        ...req.body,
                        id: req.params.id
                    },

                    teachers,

                    errors: req.validationErrors
                }
            );
        }

        const teacher = await Teacher.findByPk(
            req.body.teacherId
        );

        if (!teacher) {
            return res.status(400).render(
                'courses/edit',
                {
                    course: {
                        ...req.body,
                        id: req.params.id
                    },

                    teachers,

                    errors: [
                        'Выбранный преподаватель не существует'
                    ]
                }
            );
        }

        await course.update({
            title: req.body.title.trim(),
            credits: Number(req.body.credits),
            semester: Number(req.body.semester),
            description: req.body.description.trim(),
            teacherId: Number(req.body.teacherId)
        });

        res.redirect(`/courses/${course.id}`);

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при редактировании курса'
        });
    }
};


exports.deleteCourse = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        const course = await Course.findByPk(
            req.params.id
        );

        if (!course) {
            return res.status(404).render('404', {
                message: 'Курс не найден',
                url: req.originalUrl
            });
        }

        await course.destroy();

        res.redirect('/courses');

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при удалении курса'
        });
    }
};


exports.getStatistics = async (req, res) => {
    try {
        const totalTeachers =
            await Teacher.count();

        const totalCourses =
            await Course.count();

        const coursesBySemester =
            await Course.findAll({
                attributes: [
                    'semester',

                    [
                        sequelize.fn(
                            'COUNT',
                            sequelize.col('id')
                        ),

                        'courseCount'
                    ]
                ],

                group: [
                    'semester'
                ],

                order: [
                    ['semester', 'ASC']
                ],

                raw: true
            });

        const teachers =
            await Teacher.findAll({
                include: [
                    {
                        model: Course
                    }
                ],

                order: [
                    ['name', 'ASC']
                ]
            });

        const teacherStatistics =
            teachers.map(teacher => ({
                id: teacher.id,
                name: teacher.name,
                courseCount:
                    teacher.Courses.length
            }));

        let topTeacher = null;

        if (teacherStatistics.length > 0) {
            topTeacher =
                [...teacherStatistics].sort(
                    (a, b) =>
                        b.courseCount -
                        a.courseCount
                )[0];
        }

        res.render('statistics', {
            totalTeachers,
            totalCourses,
            coursesBySemester,
            teacherStatistics,
            topTeacher
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке статистики'
        });
    }
};