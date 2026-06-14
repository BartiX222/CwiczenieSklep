import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    price: Number,
    quantity: { type: Number, min: 1 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    total: { type: Number, required: true },
    status: {
        type: String,
        enum: ['oczekujące', 'w realizacji', 'zrealizowane', 'anulowane'],
        default: 'oczekujące'
    },
    shippingAddress: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Order', orderSchema);
