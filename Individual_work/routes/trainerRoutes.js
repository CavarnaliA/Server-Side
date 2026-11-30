const express = require('express');
const trainerController = require('../controllers/trainerController');

const { isAdmin } = require('../middleware/auth');

const {
    idRules,
    checkId,
    trainerRules
} = require('../middleware/validation');

const router = express.Router();

// Список тренеров
router.get('/', trainerController.getAllTrainers);

// Форма добавления
router.get('/new', isAdmin, trainerController.showCreateForm);

// Добавление
router.post('/', isAdmin, trainerRules, trainerController.createTrainer);

// Просмотр одного тренера
router.get('/:id', idRules, checkId, trainerController.getTrainer);

// Форма редактирования
router.get('/:id/edit', isAdmin, idRules, checkId,
    trainerController.showEditForm);

// Редактирование
router.post('/:id/edit', isAdmin, idRules, checkId,
    trainerRules, trainerController.updateTrainer);

// Удаление
router.post('/:id/delete', isAdmin, idRules, checkId,
    trainerController.deleteTrainer);

module.exports = router;