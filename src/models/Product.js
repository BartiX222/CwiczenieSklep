import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, default: 'Inne' },
    stock: { type: Number, default: 1, min: 0 },
    image: { type: String, default: '' },
}, { timestamps: true });

export default mongoose.model('Product', productSchema);
