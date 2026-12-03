function isAuthenticated(req, res, next) {
    if (!req.session.user) {
        if (req.method === 'GET') {
            return res.redirect('/login');
        }

        const error = new Error('Необходимо выполнить вход');
        error.status = 401;
        return next(error);
    }

    next();
}

function isAdmin(req, res, next) {
    if (!req.session.user) {
        return isAuthenticated(req, res, next);
    }

    if (req.session.user.role !== 'admin') {
        return res.status(403).render('403');
    }

    next();
}

module.exports = {
    isAuthenticated,
    isAdmin
};