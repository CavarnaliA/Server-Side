const authors = require('../models/authorModel');
const books = require('../models/bookModel');


// Получить всех авторов
const getAllAuthors = (req, res) => {
    res.status(200).json(authors);
};


// Получить автора по ID
const getAuthorById = (req, res) => {
    const id = Number(req.params.id);

    const author = authors.find(
        author => author.id === id
    );

    if (!author) {
        return res.status(404).json({
            error: 'Author not found'
        });
    }

    res.status(200).json(author);
};


// Получить книги выбранного автора
const getBooksByAuthor = (req, res) => {
    const id = Number(req.params.id);

    const author = authors.find(
        author => author.id === id
    );

    if (!author) {
        return res.status(404).json({
            error: 'Author not found'
        });
    }

    const authorBooks = books.filter(
        book => book.authorId === id
    );

    res.status(200).json(authorBooks);
};


module.exports = {
    getAllAuthors,
    getAuthorById,
    getBooksByAuthor
};