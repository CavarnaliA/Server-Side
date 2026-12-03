
const express = require('express');
const courseController = require('../controllers/courseController');

const { courseValidation } = require('../middleware/validation');
const { isAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', courseController.getAllCourses);

router.get(
    '/new',
    isAdmin,
    courseController.showCreateForm
);

router.post(
    '/',
    isAdmin,
    courseValidation,
    courseController.createCourse
);

router.get('/:id', courseController.getCourseById);

router.get(
    '/:id/edit',
    isAdmin,
    courseController.showEditForm
);

router.post(
    '/:id/edit',
    isAdmin,
    courseValidation,
    courseController.updateCourse
);

router.post(
    '/:id/delete',
    isAdmin,
    courseController.deleteCourse
);

module.exports = router;
