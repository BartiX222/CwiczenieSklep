import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true },
    stars: { type: Number, min: 1, max: 5, required: true },
}, { timestamps: true });

reviewSchema.index({ productId: 1, clientId: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
