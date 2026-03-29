import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'mentor', 'admin', 'recruiter'], default: 'student' },
  status: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'verified' },
  mentorDetails: {
    expertise: { type: String, default: '' },
    experience: { type: String, default: '' }
  },
  interview: {
    roomId: { type: String, default: null },
    scheduledAt: { type: Date, default: null }
  },
  score: { type: Number, default: 0 },
  completedNodes: [{ type: String }],
  roadmaps: [{
    id: { type: String },
    topic: { type: String },
    data: { type: mongoose.Schema.Types.Mixed },
    createdAt: { type: Date, default: Date.now },
    isCompleted: { type: Boolean, default: false }
  }],
  // Mentor Specific Extension
  mentorStats: {
    studentsHelped: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    pendingPayout: { type: Number, default: 0 }
  },
  mentorRequests: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String },
    topic: { type: String },
    price: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
    createdAt: { type: Date, default: Date.now }
  }]
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidate) {
  return await bcrypt.compare(candidate, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
