
const express = require('express');
const teacherController = require('../controllers/teacherController');

const { teacherValidation } = require('../middleware/validation');
const { isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', teacherController.getAllTeachers);

router.get(
    '/new',
    isAdmin,
    teacherController.showCreateForm
);

router.post(
    '/',
    isAdmin,
    teacherValidation,
    teacherController.createTeacher
);

router.get('/:id', teacherController.getTeacherById);

router.get(
    '/:id/edit',
    isAdmin,
    teacherController.showEditForm
);

router.post(
    '/:id/edit',
    isAdmin,
    teacherValidation,
    teacherController.updateTeacher
);

router.post(
    '/:id/delete',
    isAdmin,
    teacherController.deleteTeacher
);

module.exports = router;
