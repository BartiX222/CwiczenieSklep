import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'path';
import { fileURLToPath } from 'url';
import expressEjsLayouts from 'express-ejs-layouts';

import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import clientRoutes from './routes/clientRoutes.js';
import sellerRoutes from './routes/sellerRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressEjsLayouts);
app.set('layout', 'layouts/main');

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

await connectDB();

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.use((req, res, next) => {
    res.locals.appName = process.env.APP_NAME || 'Portal Aukcyjny';
    res.locals.currentUser = req.session.user || null;
    res.locals.cartCount = (req.session.cart || []).reduce((s, i) => s + i.quantity, 0);
    next();
});

app.get('/', (req, res) => {
    if (!req.session.user) return res.redirect('/auth/login');
    if (req.session.user.role === 'sprzedawca') return res.redirect('/seller/dashboard');
    return res.redirect('/client/products');
});

app.use('/auth', authRoutes);
app.use('/client', clientRoutes);
app.use('/seller', sellerRoutes);

app.use((req, res) => {
    res.status(404).render('not-found', { pageTitle: '404 - Nie znaleziono' });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).render('error', { pageTitle: 'Błąd serwera', message: 'Wystąpił błąd serwera.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Portal Aukcyjny działa na http://localhost:${PORT}`);
});
