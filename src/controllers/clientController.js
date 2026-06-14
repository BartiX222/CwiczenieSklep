import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import { encrypt } from '../services/cryptoService.js';

const CATEGORIES = ['Elektronika', 'Odzież', 'Dom i Ogród', 'Sport', 'Motoryzacja', 'Inne'];

export async function listProducts(req, res) {
    try {
        const { search, category, minPrice, maxPrice, sortBy } = req.query;

        const filter = { stock: { $gt: 0 } };
        if (search) filter.name = { $regex: search.trim(), $options: 'i' };
        if (category && CATEGORIES.includes(category)) filter.category = category;
        if (minPrice || maxPrice) {
            filter.price = {};
            if (minPrice) filter.price.$gte = parseFloat(minPrice);
            if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
        }

        let sort = { createdAt: -1 };
        if (sortBy === 'price_asc') sort = { price: 1 };
        else if (sortBy === 'price_desc') sort = { price: -1 };
        else if (sortBy === 'name_asc') sort = { name: 1 };
        else if (sortBy === 'name_desc') sort = { name: -1 };

        const products = await Product.find(filter).sort(sort);

        res.render('client/products', {
            pageTitle: 'Produkty',
            products,
            categories: CATEGORIES,
            query: req.query
        });
    } catch (err) {
        console.error(err);
        res.render('error', { pageTitle: 'Błąd', message: 'Nie udało się załadować produktów.' });
    }
}

export async function showProduct(req, res) {
    try {
        const product = await Product.findById(req.params.id).populate('sellerId', 'username');
        if (!product) return res.status(404).render('not-found', { pageTitle: '404' });

        const reviews = await Review.find({ productId: product._id })
            .populate('clientId', 'username')
            .sort({ createdAt: -1 });

        const avgStars = reviews.length
            ? (reviews.reduce((s, r) => s + r.stars, 0) / reviews.length).toFixed(1)
            : null;

        const userReview = req.session.user
            ? await Review.findOne({ productId: product._id, clientId: req.session.user.id })
            : null;

        const inCart = (req.session.cart || []).some(i => i.productId === req.params.id);

        res.render('client/product', {
            pageTitle: product.name,
            product,
            reviews,
            avgStars,
            userReview,
            inCart,
            error: req.query.error || null
        });
    } catch (err) {
        console.error(err);
        res.status(404).render('not-found', { pageTitle: '404' });
    }
}

export function showCart(req, res) {
    const cart = req.session.cart || [];
    const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
    res.render('client/cart', { pageTitle: 'Koszyk', cart, total });
}

export async function addToCart(req, res) {
    try {
        const product = await Product.findById(req.params.id);
        if (!product || product.stock < 1) return res.redirect('/client/products');

        const cart = req.session.cart || [];
        const existing = cart.find(i => i.productId === req.params.id);
        if (existing) {
            existing.quantity = Math.min(existing.quantity + 1, product.stock);
        } else {
            cart.push({
                productId: req.params.id,
                name: product.name,
                price: product.price,
                quantity: 1,
            });
        }
        req.session.cart = cart;
        res.redirect('/client/cart');
    } catch (err) {
        console.error(err);
        res.redirect('/client/products');
    }
}

export function removeFromCart(req, res) {
    req.session.cart = (req.session.cart || []).filter(i => i.productId !== req.params.id);
    res.redirect('/client/cart');
}

export async function placeOrder(req, res) {
    const cart = req.session.cart || [];
    if (!cart.length) return res.redirect('/client/cart');

    const { address } = req.body;

    try {
        for (const item of cart) {
            const product = await Product.findById(item.productId);
            if (!product || product.stock < item.quantity) {
                return res.redirect('/client/cart');
            }
        }

        const items = await Promise.all(cart.map(async (item) => {
            const product = await Product.findById(item.productId);
            return {
                productId: item.productId,
                sellerId: product.sellerId,
                name: item.name,
                price: item.price,
                quantity: item.quantity,
            };
        }));

        const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);

        await Order.create({
            clientId: req.session.user.id,
            items,
            total,
            shippingAddress: encrypt(address || ''),
            status: 'oczekujące',
        });

        for (const item of cart) {
            await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } });
        }

        req.session.cart = [];
        res.redirect('/client/orders');
    } catch (err) {
        console.error(err);
        res.redirect('/client/cart');
    }
}

export async function listOrders(req, res) {
    try {
        const orders = await Order.find({ clientId: req.session.user.id }).sort({ createdAt: -1 });
        res.render('client/orders', { pageTitle: 'Moje zamówienia', orders });
    } catch (err) {
        res.render('error', { pageTitle: 'Błąd', message: 'Nie udało się załadować zamówień.' });
    }
}

export async function addReview(req, res) {
    const { text, stars } = req.body;
    const productId = req.params.id;
    const starsNum = parseInt(stars);

    if (!text?.trim() || starsNum < 1 || starsNum > 5) {
        return res.redirect(`/client/products/${productId}?error=Wypełnij wszystkie pola recenzji.`);
    }

    try {
        await Review.findOneAndUpdate(
            { productId, clientId: req.session.user.id },
            { text: text.trim(), stars: starsNum, productId, clientId: req.session.user.id },
            { upsert: true, new: true }
        );
    } catch (err) {
        console.error(err);
    }

    res.redirect(`/client/products/${productId}`);
}
