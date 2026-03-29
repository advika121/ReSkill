import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['payment', 'payout'], default: 'payment' },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optional for payouts
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  requestId: { type: String }, // Optional for payouts
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  razorpay_order_id: { type: String },
  razorpay_payment_id: { type: String },
  razorpay_signature: { type: String },
  status: { type: String, enum: ['created', 'captured', 'failed', 'settled'], default: 'created' },
  createdAt: { type: Date, default: Date.now }
});

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
