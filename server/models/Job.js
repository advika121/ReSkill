import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  salary: { type: String, required: true },
  tags: [{ type: String }],
  type: { type: String, default: 'Full-time' },
  recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applications: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    studentName: { type: String },
    status: { type: String, enum: ['applied', 'reviewing', 'messaging', 'rejected', 'hired'], default: 'applied' },
    appliedAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now }
});

const Job = mongoose.model('Job', jobSchema);
export default Job;
