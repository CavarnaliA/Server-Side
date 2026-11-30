// Проверка, вошёл ли пользователь в аккаунт

function isAuthenticated(req, res, next) {

    if (!req.session.user) {

        return res.status(401).render('error', {
            title: 'Необходимо войти',
            message: 'Для доступа к этой странице войдите в аккаунт'
        });

    }

    next();
}


// Проверка, является ли пользователь администратором

function isAdmin(req, res, next) {

    if (!req.session.user) {

        return res.status(401).render('error', {
            title: 'Необходимо войти',
            message: 'Для выполнения действия войдите в аккаунт'
        });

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