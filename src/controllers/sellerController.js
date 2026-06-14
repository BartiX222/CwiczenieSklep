import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';

const CATEGORIES = ['Elektronika', 'Odzież', 'Dom i Ogród', 'Sport', 'Motoryzacja', 'Inne'];

export async function showDashboard(req, res) {
    try {
        const productCount = await Product.countDocuments({ sellerId: req.session.user.id });
        const orderCount = await Order.countDocuments({ 'items.sellerId': req.session.user.id });
        const reviewCount = await (async () => {
            const products = await Product.find({ sellerId: req.session.user.id }).select('_id');
            return Review.countDocuments({ productId: { $in: products.map(p => p._id) } });
        })();
        res.render('seller/dashboard', {
            pageTitle: 'Panel sprzedawcy',
            productCount,
            orderCount,
            reviewCount
        });
    } catch (err) {
        console.error(err);
        res.render('error', { pageTitle: 'Błąd', message: 'Błąd ładowania panelu.' });
    }
}

export async function listProducts(req, res) {
    try {
        const products = await Product.find({ sellerId: req.session.user.id }).sort({ createdAt: -1 });
        res.render('seller/products', { pageTitle: 'Moje produkty', products });
    } catch (err) {
        res.render('error', { pageTitle: 'Błąd', message: 'Błąd ładowania produktów.' });
    }
}

export function showAddProduct(req, res) {
    res.render('seller/product-form', {
        pageTitle: 'Dodaj produkt',
        product: null,
        categories: CATEGORIES,
        error: null
    });
}

export async function addProduct(req, res) {
    const { name, description, price, category, stock, image } = req.body;
    try {
        if (!name?.trim() || !price) {
            return res.render('seller/product-form', {
                pageTitle: 'Dodaj produkt',
                product: null,
                categories: CATEGORIES,
                error: 'Nazwa i cena są wymagane.'
            });
        }
        await Product.create({
            sellerId: req.session.user.id,
            name: name.trim(),
            description: description?.trim() || '',
            price: parseFloat(price),
            category: category || 'Inne',
            stock: parseInt(stock) || 0,
            image: image?.trim() || '',
        });
        res.redirect('/seller/products');
    } catch (err) {
        console.error(err);
        res.render('seller/product-form', {
            pageTitle: 'Dodaj produkt',
            product: null,
            categories: CATEGORIES,
            error: 'Błąd podczas dodawania produktu.'
        });
    }
}

export async function showEditProduct(req, res) {
    try {
        const product = await Product.findOne({ _id: req.params.id, sellerId: req.session.user.id });
        if (!product) return res.status(404).render('not-found', { pageTitle: '404' });
        res.render('seller/product-form', {
            pageTitle: 'Edytuj produkt',
            product,
            categories: CATEGORIES,
            error: null
        });
    } catch (err) {
        res.status(404).render('not-found', { pageTitle: '404' });
    }
}

export async function editProduct(req, res) {
    const { name, description, price, category, stock, image } = req.body;
    try {
        await Product.findOneAndUpdate(
            { _id: req.params.id, sellerId: req.session.user.id },
            {
                name: name.trim(),
                description: description?.trim() || '',
                price: parseFloat(price),
                category: category || 'Inne',
                stock: parseInt(stock) || 0,
                image: image?.trim() || '',
            }
        );
        res.redirect('/seller/products');
    } catch (err) {
        console.error(err);
        const product = await Product.findById(req.params.id).catch(() => null);
        res.render('seller/product-form', {
            pageTitle: 'Edytuj produkt',
            product,
            categories: CATEGORIES,
            error: 'Błąd podczas edycji produktu.'
        });
    }
}

export async function deleteProduct(req, res) {
    try {
        await Product.findOneAndDelete({ _id: req.params.id, sellerId: req.session.user.id });
    } catch (err) {
        console.error(err);
    }
    res.redirect('/seller/products');
}

export async function listOrders(req, res) {
    try {
        const sellerId = req.session.user.id;
        const orders = await Order.find({ 'items.sellerId': sellerId })
            .populate('clientId', 'username')
            .sort({ createdAt: -1 });
        res.render('seller/orders', { pageTitle: 'Zamówienia', orders, sellerId });
    } catch (err) {
        res.render('error', { pageTitle: 'Błąd', message: 'Błąd ładowania zamówień.' });
    }
}

export async function listReviews(req, res) {
    try {
        const products = await Product.find({ sellerId: req.session.user.id }).select('_id');
        const productIds = products.map(p => p._id);
        const reviews = await Review.find({ productId: { $in: productIds } })
            .populate('productId', 'name')
            .populate('clientId', 'username')
            .sort({ createdAt: -1 });
        res.render('seller/reviews', { pageTitle: 'Opinie klientów', reviews });
    } catch (err) {
        res.render('error', { pageTitle: 'Błąd', message: 'Błąd ładowania opinii.' });
    }
}
