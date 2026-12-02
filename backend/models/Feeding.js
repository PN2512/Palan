const mongoose = require('mongoose');

const feedingSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    petName: { type: String, required: true, trim: true },
    time: { type: String, required: true },
    food: { type: String, required: true, trim: true },
    portion: { type: String, default: 'Standard portion' }
}, { timestamps: true });

module.exports = mongoose.model('Feeding', feedingSchema);
