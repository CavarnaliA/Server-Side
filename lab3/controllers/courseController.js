const courses = require('../models/courseModel');


exports.getCourses = (req, res) => {
    const search = req.query.search || '';
    const semester = req.query.semester || '';

    let filteredCourses = [...courses];

    if (search) {
        const searchText = search.toLowerCase();

        filteredCourses = filteredCourses.filter(course =>
            course.title.toLowerCase().includes(searchText) ||
            course.teacher.toLowerCase().includes(searchText)
        );
    }

    if (semester) {
        filteredCourses = filteredCourses.filter(
            course => course.semester === Number(semester)
        );
    }

    res.render('courses/index', {
        courses: filteredCourses,
        search,
        semester
    });
};

exports.getCourse = (req, res) => {
    const course = courses.find(
        course => course.id === Number(req.params.id)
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
};

exports.showCreateForm = (req, res) => {
    res.render('courses/create', {
        errors: [],
        formData: {}
    });
};

exports.createCourse = (req, res) => {
    const errors = res.locals.validationErrors || [];

    if (errors.length > 0) {
        return res.status(400).render('courses/create', {
            errors,
            formData: req.body
        });
    }

    const newId =
        courses.length > 0
            ? Math.max(...courses.map(course => course.id)) + 1
            : 1;

    const newCourse = {
        id: newId,
        title: req.body.title.trim(),
        teacher: req.body.teacher.trim(),
        credits: Number(req.body.credits),
        semester: Number(req.body.semester),
        description: req.body.description.trim()
    };

    courses.push(newCourse);

    res.redirect('/courses');
};

exports.showEditForm = (req, res) => {
    const course = courses.find(
        course => course.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).render('404', {
            message: 'Курс не найден',
            url: req.originalUrl
        });
    }

    res.render('courses/edit', {
        course,
        errors: []
    });
};

exports.updateCourse = (req, res) => {
    const course = courses.find(
        course => course.id === Number(req.params.id)
    );

    if (!course) {
        return res.status(404).render('404', {
            message: 'Курс не найден',
            url: req.originalUrl
        });
    }

    const errors = res.locals.validationErrors || [];

    if (errors.length > 0) {
        return res.status(400).render('courses/edit', {
            errors,
            course: {
                id: course.id,
                ...req.body
            }
        });
    }

    course.title = req.body.title.trim();
    course.teacher = req.body.teacher.trim();
    course.credits = Number(req.body.credits);
    course.semester = Number(req.body.semester);
    course.description = req.body.description.trim();

    res.redirect(`/courses/${course.id}`);
};

exports.deleteCourse = (req, res) => {
    const index = courses.findIndex(
        course => course.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).render('404', {
            message: 'Курс не найден',
            url: req.originalUrl
        });
    }

    courses.splice(index, 1);

    res.redirect('/courses');
};