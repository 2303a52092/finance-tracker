const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  amountInUSD: { type: Number },
  category: { type: String, required: true },
  description: { type: String, trim: true },
  date: { type: Date, default: Date.now },
  tags: [String],
  isRecurring: { type: Boolean, default: false },
  recurringPeriod: { type: String, enum: ['daily', 'weekly', 'monthly', 'yearly', null] },
  attachmentUrl: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
