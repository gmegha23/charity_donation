// backend/models/Donation.js
const mongoose = require('mongoose');

const donationSchema = new mongoose.Schema({
  donorName: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, required: true },
  donationType: { type: String, required: true, trim: true }, // e.g., "Money", "Clothes", "Food"
  notes: { type: String, trim: true }
}, { timestamps: true });

module.exports = mongoose.model('Donation', donationSchema);
