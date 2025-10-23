// backend/server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Donation = require('./models/Donation');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.set("strictQuery", false);
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/charityDB';
mongoose.connect(uri)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// --- Routes ---

// Create donation
app.post('/donations', async (req, res) => {
  try {
    const { donorName, amount, date, donationType, notes } = req.body;
    const donation = new Donation({ donorName, amount, date, donationType, notes });
    const saved = await donation.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save donation' });
  }
});

// 🔹 Summary route must be before :id route
app.get('/donations/summary', async (req, res) => {
  try {
    const totalResult = await Donation.aggregate([
      { $group: { _id: null, totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    const byType = await Donation.aggregate([
      { $group: { _id: '$donationType', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);
    res.json({
      total: totalResult[0] || { totalAmount: 0, count: 0 },
      byType
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to compute summary' });
  }
});

// Get all donations (optional filters)
app.get('/donations', async (req, res) => {
  try {
    const { type, startDate, endDate } = req.query;
    const filter = {};
    if (type) filter.donationType = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const donations = await Donation.find(filter).sort({ date: -1 });
    res.json(donations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch donations' });
  }
});

// Get single donation
app.get('/donations/:id', async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ error: 'Donation not found' });
    res.json(donation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch donation' });
  }
});

// Update donation
app.put('/donations/:id', async (req, res) => {
  try {
    const updated = await Donation.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ error: 'Donation not found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update donation' });
  }
});

// Delete donation
app.delete('/donations/:id', async (req, res) => {
  try {
    await Donation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete donation' });
  }
});

// --- Start server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
