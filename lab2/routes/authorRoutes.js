const express = require('express');
const router = express.Router();

const {
    getAllAuthors,
    getAuthorById,
    getBooksByAuthor
} = require('../controllers/authorController');

router.get('/', getAllAuthors);

router.get('/:id/books', getBooksByAuthor);

router.get('/:id', getAuthorById);

module.exports = router;