export function requireAuth(req, res, next) {
    if (req.session?.user) return next();
    return res.redirect('/auth/login');
}

export function requireKlient(req, res, next) {
    if (req.session?.user?.role === 'klient') return next();
    return res.status(403).render('error', {
        pageTitle: 'Brak dostępu',
        message: 'Ta sekcja jest dostępna tylko dla klientów.'
    });
}

export function requireSprzedawca(req, res, next) {
    if (req.session?.user?.role === 'sprzedawca') return next();
    return res.status(403).render('error', {
        pageTitle: 'Brak dostępu',
        message: 'Ta sekcja jest dostępna tylko dla sprzedawców.'
    });
}
