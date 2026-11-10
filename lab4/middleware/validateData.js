function validateTeacher(req, res, next) {
    const {
        name,
        email,
        department,
        academicDegree
    } = req.body;

    const errors = [];

    if (!name || !name.trim()) {
        errors.push('Имя преподавателя обязательно');
    } else if (!/^[\p{L}\s]+$/u.test(name.trim())) {
        errors.push(
            'Имя преподавателя должно содержать только буквы'
        );
    }

    if (!email || !email.trim()) {
        errors.push('Email обязателен');
    } else {
        const emailPattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            errors.push('Введите корректный email');
        }
    }

    if (!department || !department.trim()) {
        errors.push('Кафедра обязательна');
    } else if (!/^[\p{L}\s]+$/u.test(department.trim())) {
        errors.push(
            'Кафедра должна содержать только буквы'
        );
    }

    if (!academicDegree || !academicDegree.trim()) {
        errors.push('Учёная степень обязательна');
    } else if (!/^[\p{L}\s]+$/u.test(academicDegree.trim())) {
        errors.push(
            'Учёная степень должна содержать только буквы'
        );
    }

    req.validationErrors = errors;

    next();
}


function validateCourse(req, res, next) {
    const {
        title,
        credits,
        semester,
        description,
        teacherId
    } = req.body;

    const errors = [];

    if (!title || !title.trim()) {
        errors.push('Название курса обязательно');
    }

    const creditsNumber = Number(credits);

    if (
        !Number.isInteger(creditsNumber) ||
        creditsNumber <= 0
    ) {
        errors.push(
            'Количество кредитов должно быть положительным числом'
        );
    }

    const semesterNumber = Number(semester);

    if (
        !Number.isInteger(semesterNumber) ||
        semesterNumber < 1 ||
        semesterNumber > 8
    ) {
        errors.push(
            'Семестр должен находиться в диапазоне от 1 до 8'
        );
    }

    if (!description || !description.trim()) {
        errors.push('Описание обязательно');
    }

    if (!teacherId) {
        errors.push('Выберите преподавателя');
    }

    req.validationErrors = errors;

    next();
}


module.exports = {
    validateTeacher,
    validateCourse
};