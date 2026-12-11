const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

router.use(protect);

// AI Financial Insights (rule-based without external AI API)
router.get('/insights', async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const transactions = await Transaction.find({
      user: req.user._id,
      date: { $gte: startOfMonth }
    });

    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const savingsRate = income > 0 ? ((income - expenses) / income * 100).toFixed(1) : 0;

    const byCategory = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });
    const topCategory = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];

    const insights = [];
    
    if (savingsRate < 20) {
      insights.push({ type: 'warning', title: 'Low Savings Rate', message: `Your savings rate is ${savingsRate}%. Aim for at least 20% to build financial security.`, icon: '⚠️' });
    } else {
      insights.push({ type: 'success', title: 'Great Savings!', message: `You're saving ${savingsRate}% of your income this month. Keep it up!`, icon: '🎉' });
    }

    if (topCategory) {
      const pct = ((topCategory[1] / expenses) * 100).toFixed(0);
      insights.push({ type: 'info', title: 'Top Expense Category', message: `${topCategory[0]} accounts for ${pct}% of your expenses this month.`, icon: '📊' });
    }

    if (expenses > income) {
      insights.push({ type: 'danger', title: 'Overspending Alert', message: 'Your expenses exceed income this month. Review discretionary spending.', icon: '🚨' });
    }

    insights.push({
      type: 'tip', title: 'AI Tip',
      message: income > 0 ? `Based on your spending, consider allocating ${(income * 0.5).toFixed(2)} to needs, ${(income * 0.3).toFixed(2)} to wants, and ${(income * 0.2).toFixed(2)} to savings (50/30/20 rule).` : 'Add your income transactions to get personalized AI insights.',
      icon: '💡'
    });

    res.json({ success: true, insights, summary: { income, expenses, savingsRate, balance: income - expenses } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
