const { Op } = require('sequelize');

const {
    Teacher,
    Course
} = require('../models');


function validId(id) {
    const number = Number(id);

    return Number.isInteger(number) && number > 0;
}


exports.getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.findAll({
            include: [
                {
                    model: Course
                }
            ],

            order: [
                ['id', 'ASC']
            ]
        });

        res.render('teachers/index', {
            teachers,
            message: null
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке преподавателей'
        });
    }
};


exports.getTeacherById = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        const teacher = await Teacher.findByPk(
            req.params.id,
            {
                include: [
                    {
                        model: Course
                    }
                ]
            }
        );

        if (!teacher) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        res.render('teachers/details', {
            teacher
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке преподавателя'
        });
    }
};


exports.showCreateForm = (req, res) => {
    res.render('teachers/create', {
        teacher: {},
        errors: []
    });
};


exports.createTeacher = async (req, res) => {
    try {
        if (
            req.validationErrors &&
            req.validationErrors.length > 0
        ) {
            return res.status(400).render(
                'teachers/create',
                {
                    teacher: req.body,
                    errors: req.validationErrors
                }
            );
        }

        const existingTeacher =
            await Teacher.findOne({
                where: {
                    email: req.body.email.trim()
                }
            });

        if (existingTeacher) {
            return res.status(400).render(
                'teachers/create',
                {
                    teacher: req.body,
                    errors: [
                        'Преподаватель с таким email уже существует'
                    ]
                }
            );
        }

        await Teacher.create({
            name: req.body.name.trim(),
            email: req.body.email.trim(),
            department:
                req.body.department.trim(),

            academicDegree:
                req.body.academicDegree.trim()
        });

        res.redirect('/teachers');

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при добавлении преподавателя'
        });
    }
};


exports.showEditForm = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        const teacher = await Teacher.findByPk(
            req.params.id
        );

        if (!teacher) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        res.render('teachers/edit', {
            teacher,
            errors: []
        });

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при загрузке формы'
        });
    }
};


exports.updateTeacher = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        const teacher = await Teacher.findByPk(
            req.params.id
        );

        if (!teacher) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        if (
            req.validationErrors &&
            req.validationErrors.length > 0
        ) {
            return res.status(400).render(
                'teachers/edit',
                {
                    teacher: {
                        ...req.body,
                        id: req.params.id
                    },

                    errors: req.validationErrors
                }
            );
        }

        const duplicateEmail =
            await Teacher.findOne({
                where: {
                    email: req.body.email.trim(),

                    id: {
                        [Op.ne]: teacher.id
                    }
                }
            });

        if (duplicateEmail) {
            return res.status(400).render(
                'teachers/edit',
                {
                    teacher: {
                        ...req.body,
                        id: req.params.id
                    },

                    errors: [
                        'Этот email уже используется другим преподавателем'
                    ]
                }
            );
        }

        await teacher.update({
            name: req.body.name.trim(),
            email: req.body.email.trim(),
            department:
                req.body.department.trim(),

            academicDegree:
                req.body.academicDegree.trim()
        });

        res.redirect(
            `/teachers/${teacher.id}`
        );

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при редактировании преподавателя'
        });
    }
};


exports.deleteTeacher = async (req, res) => {
    try {
        if (!validId(req.params.id)) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        const teacher = await Teacher.findByPk(
            req.params.id
        );

        if (!teacher) {
            return res.status(404).render('404', {
                message: 'Преподаватель не найден',
                url: req.originalUrl
            });
        }

        const courseCount =
            await Course.count({
                where: {
                    teacherId: teacher.id
                }
            });

        if (courseCount > 0) {
            const teachers =
                await Teacher.findAll({
                    include: [
                        {
                            model: Course
                        }
                    ],

                    order: [
                        ['id', 'ASC']
                    ]
                });

            return res.status(400).render(
                'teachers/index',
                {
                    teachers,

                    message:
                        'Невозможно удалить преподавателя, у которого есть курсы'
                }
            );
        }

        await teacher.destroy();

        res.redirect('/teachers');

    } catch (error) {
        res.status(500).render('error', {
            message: 'Ошибка при удалении преподавателя'
        });
    }
};