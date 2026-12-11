const express = require('express');
const router = express.Router();
const Budget = require('../models/Budget');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const budgets = await Budget.find({
      user: req.user._id,
      month: parseInt(month) || now.getMonth() + 1,
      year: parseInt(year) || now.getFullYear()
    });
    res.json({ success: true, budgets });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const now = new Date();
    const { category, limit, currency, month, year } = req.body;
    
    const existing = await Budget.findOne({
      user: req.user._id, category,
      month: month || now.getMonth() + 1,
      year: year || now.getFullYear()
    });

    if (existing) {
      existing.limit = limit;
      existing.currency = currency || existing.currency;
      await existing.save();
      return res.json({ success: true, budget: existing });
    }

    const budget = await Budget.create({
      ...req.body, user: req.user._id,
      month: month || now.getMonth() + 1,
      year: year || now.getFullYear()
    });
    res.status(201).json({ success: true, budget });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Budget.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.json({ success: true, message: 'Budget deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
