const books = require('../models/bookModel');
const authors = require('../models/authorModel');

const getAllBooks = (req, res) => {
    const { genre, year } = req.query;

    let result = books;

    if (genre) {
        result = result.filter(book =>
            book.genre.toLowerCase() === genre.toLowerCase()
        );
    }

    if (year) {
        result = result.filter(book =>
            book.year === Number(year)
        );
    }

    res.status(200).json(result);
};

const getBookById = (req, res) => {
    const id = Number(req.params.id);

    const book = books.find(book => book.id === id);

    if (!book) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }

    res.status(200).json(book);
};

const createBook = (req, res) => {
    const { title, authorId, genre, year } = req.body;

    if (!title || authorId === undefined || !genre || year === undefined) {
        return res.status(400).json({
            error: 'All fields are required'
        });
    }

    const authorExists = authors.some(
        author => author.id === Number(authorId)
    );

    if (!authorExists) {
        return res.status(400).json({
            error: 'Author not found'
        });
    }

    const newBook = {
        id: books.length + 1,
        title,
        authorId: Number(authorId),
        genre,
        year: Number(year)
    };

    books.push(newBook);

    res.status(201).json(newBook);
};

const updateBook = (req, res) => {
    const id = Number(req.params.id);

    const book = books.find(book => book.id === id);

    if (!book) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }

    if (req.body.title !== undefined) {
        book.title = req.body.title;
    }

    if (req.body.authorId !== undefined) {
        book.authorId = Number(req.body.authorId);
    }

    if (req.body.genre !== undefined) {
        book.genre = req.body.genre;
    }

    if (req.body.year !== undefined) {
        book.year = Number(req.body.year);
    }

    res.status(200).json(book);
};

const deleteBook = (req, res) => {
    const id = Number(req.params.id);

    const index = books.findIndex(book => book.id === id);

    if (index === -1) {
        return res.status(404).json({
            error: 'Book not found'
        });
    }

    const deletedBook = books.splice(index, 1);

    res.status(200).json({
        message: 'Book deleted',
        book: deletedBook[0]
    });
};

const searchBooks = (req, res) => {
    const { title } = req.query;

    if (!title) {
        return res.status(400).json({
            error: 'Title query parameter is required'
        });
    }

    const result = books.filter(book =>
        book.title.toLowerCase().includes(title.toLowerCase())
    );

    res.status(200).json(result);
};

const getStatistics = (req, res) => {
    const genres = new Set(books.map(book => book.genre));

    const newestBook = books.reduce((newest, book) =>
        book.year > newest.year ? book : newest
    );

    const oldestBook = books.reduce((oldest, book) =>
        book.year < oldest.year ? book : oldest
    );

    res.status(200).json({
        booksCount: books.length,
        authorsCount: authors.length,
        genresCount: genres.size,
        newestBook,
        oldestBook
    });
};

module.exports = {
    getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    searchBooks,
    getStatistics
};