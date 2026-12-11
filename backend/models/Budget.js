const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true },
  limit: { type: Number, required: true },
  spent: { type: Number, default: 0 },
  month: { type: Number, required: true },
  year: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  alert: { type: Boolean, default: true },
  alertThreshold: { type: Number, default: 80 }
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);
