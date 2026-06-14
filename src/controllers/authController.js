import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { encrypt } from '../services/cryptoService.js';

export function showLogin(req, res) {
    if (req.session.user) return res.redirect('/');
    res.render('auth/login', { pageTitle: 'Logowanie', error: null });
}

export async function handleLogin(req, res) {
    const { username, password } = req.body;
    try {
        const user = await User.findOne({ username: username.trim() });
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.render('auth/login', {
                pageTitle: 'Logowanie',
                error: 'Nieprawidłowa nazwa użytkownika lub hasło.'
            });
        }
        req.session.user = { id: user._id.toString(), username: user.username, role: user.role };
        return res.redirect(user.role === 'sprzedawca' ? '/seller/dashboard' : '/client/products');
    } catch (err) {
        console.error(err);
        res.render('auth/login', { pageTitle: 'Logowanie', error: 'Błąd serwera. Spróbuj ponownie.' });
    }
}

export function showRegister(req, res) {
    if (req.session.user) return res.redirect('/');
    res.render('auth/register', { pageTitle: 'Rejestracja', error: null });
}

export async function handleRegister(req, res) {
    const { username, email, password, role, address, phone } = req.body;
    try {
        const exists = await User.findOne({ $or: [{ username: username.trim() }, { email: email.trim() }] });
        if (exists) {
            return res.render('auth/register', {
                pageTitle: 'Rejestracja',
                error: 'Użytkownik o tej nazwie lub adresie e-mail już istnieje.'
            });
        }
        if (!['klient', 'sprzedawca'].includes(role)) {
            return res.render('auth/register', { pageTitle: 'Rejestracja', error: 'Nieprawidłowa rola.' });
        }
        const passwordHash = await bcrypt.hash(password, 12);
        await User.create({
            username: username.trim(),
            email: email.trim(),
            passwordHash,
            role,
            address: encrypt(address || ''),
            phone: encrypt(phone || ''),
        });
        return res.redirect('/auth/login');
    } catch (err) {
        console.error(err);
        res.render('auth/register', { pageTitle: 'Rejestracja', error: 'Błąd podczas rejestracji. Spróbuj ponownie.' });
    }
}

export function handleLogout(req, res) {
    req.session.destroy(() => res.redirect('/auth/login'));
}
