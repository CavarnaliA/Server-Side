function validateCourse(req, res, next) {
    const {
        title,
        teacher,
        credits,
        semester,
        description
    } = req.body;

    const errors = [];

    if (!title || !title.trim()) {
        errors.push('Название дисциплины обязательно');
    }

    if (!teacher || !teacher.trim()) {
        errors.push('Преподаватель обязателен');
    }

    if (!credits || isNaN(Number(credits)) || Number(credits) <= 0) {
        errors.push('Количество кредитов должно быть положительным числом');
    }

    if (
        !semester ||
        !Number.isInteger(Number(semester)) ||
        Number(semester) < 1 ||
        Number(semester) > 8
    ) {
        errors.push('Семестр должен находиться в диапазоне от 1 до 8');
    }

    if (!description || !description.trim()) {
        errors.push('Описание обязательно');
    }

    res.locals.validationErrors = errors;

    next();
}

module.exports = validateCourse;