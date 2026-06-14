import mongoose from 'mongoose';
export default mongoose.model('WorkEntry',
    new mongoose.Schema({
        username: String,
        displayName: String,
        description: String,
        startTime: Date,
        endTime: Date,
        status: String
    })
);
