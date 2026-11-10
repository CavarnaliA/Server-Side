const express = require('express');
const router = express.Router();

const {
    getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    searchBooks
} = require('../controllers/bookController');

router.get('/search', searchBooks);

router.get('/', getAllBooks);

router.get('/:id', getBookById);

router.post('/', createBook);

router.patch('/:id', updateBook);

router.delete('/:id', deleteBook);

module.exports = router;