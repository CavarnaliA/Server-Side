const express = require('express');
const workoutController = require('../controllers/workoutController');

const { isAdmin } = require('../middleware/auth');

const {
    idRules,
    checkId,
    workoutRules
} = require('../middleware/validation');

const router = express.Router();

// Список тренировок
router.get('/', workoutController.getAllWorkouts);

// Форма добавления
router.get('/new', isAdmin, workoutController.showCreateForm);

// Добавление
router.post('/', isAdmin, workoutRules, workoutController.createWorkout);

// Просмотр одной тренировки
router.get('/:id', idRules, checkId, workoutController.getWorkout);

// Форма редактирования
router.get('/:id/edit', isAdmin, idRules, checkId,
    workoutController.showEditForm);

// Редактирование
router.post('/:id/edit', isAdmin, idRules, checkId,
    workoutRules, workoutController.updateWorkout);

// Удаление
router.post('/:id/delete', isAdmin, idRules, checkId,
    workoutController.deleteWorkout);

module.exports = router;