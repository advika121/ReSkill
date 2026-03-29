import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer } from 'http';
import { Server } from 'socket.io';

import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';
import { protect } from './middleware/authMiddleware.js';
import { generateAdvisorResponse, evaluateInterview, generateRoadmapGraph } from './services/ai.js';
import User from './models/User.js';
import Transaction from './models/Transaction.js';
import Job from './models/Job.js';
import ChatMessage from './models/ChatMessage.js';
import MentorshipMessage from './models/MentorshipMessage.js';
import Razorpay from 'razorpay';
import crypto from 'crypto';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ── Razorpay Configuration ───────────────────────────────────────────────────
const razorpay = new Razorpay({
  key_id: 'rzp_test_SWm0u54LyJkZDr',
  key_secret: 'gyiAjpD1vY74qjfQWU2mii1a',
});

// ── Database Connection ──────────────────────────────────────────────────────
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/reskill')
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => console.error('❌ MongoDB Error:', err));

// ── Auth & Admin Routes ───────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ReSkill Backend is Running 🚀' });
});

// ── AI Career Advisor ─────────────────────────────────────────────────────────
app.post('/api/advisor/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    const reply = await generateAdvisorResponse(message, history);

    res.json({ role: 'assistant', content: reply });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/roadmap/generate', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ error: 'Topic is required' });
    
    // Generate AI Roadmap
    const roadmap = await generateRoadmapGraph(topic);
    res.json(roadmap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Get User's Saved Roadmaps ─────────────────────────────────────────────────
app.get('/api/roadmap/my', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ roadmaps: user.roadmaps, completedNodes: user.completedNodes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Save Roadmap to User Profile ──────────────────────────────────────────────
app.post('/api/roadmap/save', protect, async (req, res) => {
  try {
    const { topic, roadmap } = req.body;
    const user = await User.findById(req.user._id);
    
    // Check limit
    const activeRoadmaps = user.roadmaps.filter(r => !r.isCompleted);
    if (activeRoadmaps.length >= 3) {
      return res.status(400).json({ error: 'You can only have 3 active roadmaps at a time. Complete an existing roadmap before generating a new one!' });
    }

    const newMap = {
      id: new mongoose.Types.ObjectId().toString(),
      topic: topic || 'AI Generated Roadmap',
      data: roadmap,
      isCompleted: false
    };

    user.roadmaps.push(newMap);
    await user.save();
    
    res.json({ message: 'Roadmap saved successfully', roadmaps: user.roadmaps });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Mark Roadmap Node as Completed and Add Points ───────────────────────────────
app.post('/api/roadmap/complete', protect, async (req, res) => {
  try {
    const { nodeId } = req.body;
    const user = await User.findById(req.user._id);
    
    if (!user.completedNodes.includes(nodeId)) {
      user.completedNodes.push(nodeId);
      user.score += 10; // Award 10 points
      await user.save();
    }
    
    res.json({ score: user.score, completedNodes: user.completedNodes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Roadmap Data (Legacy/Fallback) ────────────────────────────────────────────
app.get('/api/roadmap/:role', (req, res) => {
  const { role } = req.params;

  const roadmaps = {
    'fullstack': {
      nodes: [
        { id: 'html', label: 'HTML & CSS', status: 'done', position: [-4, 0, 0] },
        { id: 'js', label: 'JavaScript', status: 'done', position: [-2, 1, 0] },
        { id: 'react', label: 'React', status: 'in-progress', position: [0, 2, 0] },
        { id: 'node', label: 'Node.js', status: 'in-progress', position: [0, 0, 1] },
        { id: 'db', label: 'Databases', status: 'pending', position: [2, 1, 1] },
        { id: 'api', label: 'REST & GraphQL', status: 'pending', position: [2, -1, 0] },
        { id: 'docker', label: 'Docker & DevOps', status: 'pending', position: [4, 0, 2] },
        { id: 'system', label: 'System Design', status: 'pending', position: [4, 2, 0] },
      ],
      edges: [
        ['html', 'js'], ['js', 'react'], ['js', 'node'],
        ['react', 'api'], ['node', 'db'], ['db', 'api'],
        ['api', 'docker'], ['docker', 'system'],
      ],
    },
    'datascience': {
      nodes: [
        { id: 'python', label: 'Python', status: 'done', position: [-4, 0, 0] },
        { id: 'stat', label: 'Statistics', status: 'done', position: [-2, 1, 0] },
        { id: 'pandas', label: 'Pandas & NumPy', status: 'in-progress', position: [0, 2, 0] },
        { id: 'viz', label: 'Data Visualization', status: 'pending', position: [0, 0, 1] },
        { id: 'ml', label: 'Machine Learning', status: 'pending', position: [2, 1, 1] },
        { id: 'dl', label: 'Deep Learning', status: 'pending', position: [4, 2, 0] },
        { id: 'mlops', label: 'MLOps', status: 'pending', position: [4, 0, 2] },
      ],
      edges: [
        ['python', 'stat'], ['python', 'pandas'],
        ['stat', 'ml'], ['pandas', 'viz'], ['pandas', 'ml'],
        ['ml', 'dl'], ['dl', 'mlops'],
      ],
    },
  };

  const data = roadmaps[role.toLowerCase()] || roadmaps['fullstack'];
  res.json(data);
});

// ── Jobs ──────────────────────────────────────────────────────────────────────
app.get('/api/jobs', (req, res) => {
  const jobs = [
    { id: 1, title: 'Senior Full-Stack Engineer', company: 'Stripe', location: 'Remote', salary: '$160k–$220k', match: 92, tags: ['React', 'Node.js', 'PostgreSQL'] },
    { id: 2, title: 'Frontend Engineer', company: 'Vercel', location: 'San Francisco, CA', salary: '$140k–$180k', match: 88, tags: ['React', 'TypeScript', 'Next.js'] },
    { id: 3, title: 'Backend Engineer', company: 'Supabase', location: 'Remote', salary: '$120k–$160k', match: 85, tags: ['Node.js', 'PostgreSQL', 'Go'] },
    { id: 4, title: 'ML Engineer', company: 'Cohere', location: 'Remote', salary: '$150k–$210k', match: 78, tags: ['Python', 'PyTorch', 'MLOps'] },
    { id: 5, title: 'DevOps Engineer', company: 'Cloudflare', location: 'Austin, TX', salary: '$130k–$170k', match: 75, tags: ['Docker', 'Kubernetes', 'Terraform'] },
  ];
  res.json(jobs);
});

// ── Mentors ───────────────────────────────────────────────────────────────────
app.get('/api/mentors', async (req, res) => {
  try {
    const mentors = await User.find({ role: 'mentor', status: 'verified' }).select('-password');
    res.json(mentors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student side: Request a connection with a mentor
app.post('/api/mentors/connect/:mentorId', protect, async (req, res) => {
  try {
    const { topic } = req.body;
    const { mentorId } = req.params;
    
    console.log(`📩 Connection Request: Student ${req.user.name} -> Mentor ${mentorId} | Topic: ${topic}`);

    const mentor = await User.findById(mentorId);
    
    if (!mentor || mentor.role !== 'mentor') {
      console.log(`❌ Mentor not found or invalid role: ${mentorId}`);
      return res.status(404).json({ error: 'Mentor not found' });
    }

    // Checking if already requested
    const existing = mentor.mentorRequests.find(r => r.studentId.toString() === req.user._id.toString());
    if (existing && existing.status === 'pending') {
      console.log(`⚠️ Request already pending for student: ${req.user.name}`);
      return res.status(400).json({ error: 'Request already pending' });
    }

    mentor.mentorRequests.push({
      studentId: req.user._id,
      studentName: req.user.name,
      topic: topic || 'General Mentorship'
    });

    await mentor.save();
    console.log(`✅ Request queued successfully for ${mentor.name}`);
    res.json({ message: 'Request sent successfully!' });
  } catch (err) {
    console.error(`🔥 Connect Error:`, err);
    res.status(500).json({ error: err.message });
  }
});

// Student side: Get my pending/accepted requests
app.get('/api/student/requests', protect, async (req, res) => {
  try {
    const mentors = await User.find({ 'mentorRequests.studentId': req.user._id });
    const requests = mentors.map(m => {
      const reqInfo = m.mentorRequests.find(r => r.studentId.toString() === req.user._id.toString());
      return {
        mentorId: m._id,
        mentorName: m.name,
        ...reqInfo.toObject()
      };
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Payment Integration ───────────────────────────────────────────────────────

// 1. Create Order
app.post('/api/payment/create-order', protect, async (req, res) => {
  try {
    const { mentorId, requestId, amount } = req.body;
    
    const options = {
      amount: amount * 100, // in paisa
      currency: "INR",
      receipt: `receipt_${requestId}`,
    };

    const order = await razorpay.orders.create(options);
    
    // Create transaction record
    await Transaction.create({
      studentId: req.user._id,
      mentorId,
      requestId,
      amount,
      razorpay_order_id: order.id,
      status: 'created'
    });

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Verify Signature
app.post('/api/payment/verify-signature', protect, async (req, res) => {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      mentorId,
      requestId
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", 'gyiAjpD1vY74qjfQWU2mii1a')
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      // Payment Verified
      const transaction = await Transaction.findOne({ razorpay_order_id });
      transaction.razorpay_payment_id = razorpay_payment_id;
      transaction.razorpay_signature = razorpay_signature;
      transaction.status = 'captured';
      await transaction.save();

      // Update Mentor Request Status in User Model
      const mentor = await User.findById(mentorId);
      const request = mentor.mentorRequests.id(requestId);
      request.paymentStatus = 'paid';
      
      // Add to mentor earnings and pending payout
      mentor.mentorStats.totalEarnings += request.price;
      mentor.mentorStats.pendingPayout += request.price;
      mentor.mentorStats.studentsHelped += 1;
      
      await mentor.save();

      res.json({ status: 'ok', message: 'Payment verified and mentorship unlocked!' });
    } else {
      res.status(400).json({ status: 'fail', message: 'Invalid signature' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Admin Payouts ────────────────────────────────────────────────────────────

app.get('/api/admin/payouts', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    const mentors = await User.find({ role: 'mentor', 'mentorStats.pendingPayout': { $gt: 0 } });
    res.json(mentors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/settle-payout', protect, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
    const { mentorId } = req.body;
    const mentor = await User.findById(mentorId);
    
    if (mentor.mentorStats.pendingPayout > 0) {
      await Transaction.create({
        type: 'payout',
        mentorId: mentor._id,
        amount: mentor.mentorStats.pendingPayout,
        status: 'settled'
      });
      
      mentor.mentorStats.pendingPayout = 0;
      await mentor.save();
    }
    
    res.json({ message: 'Payout settled successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mentor Dashboard: Get analytics and requests
app.get('/api/mentor/dashboard', protect, async (req, res) => {
  try {
    if (req.user.role !== 'mentor') return res.status(403).json({ error: 'Access denied' });
    
    const mentor = await User.findById(req.user._id);
    
    res.json({
      stats: mentor.mentorStats,
      requests: mentor.mentorRequests
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mentor side: Transaction Log
app.get('/api/mentor/transactions', protect, async (req, res) => {
  try {
    if (req.user.role !== 'mentor') return res.status(403).json({ error: 'Access denied' });
    
    const transactions = await Transaction.find({ mentorId: req.user._id })
      .populate('studentId', 'name')
      .sort({ createdAt: -1 });
      
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mentor side: Act on a request (Accept/Decline)
app.post('/api/mentor/request-action', protect, async (req, res) => {
  try {
    const { requestId, action, price } = req.body; // action: 'accepted' or 'declined'
    const mentor = await User.findById(req.user._id);
    
    const request = mentor.mentorRequests.id(requestId);
    if (!request) return res.status(404).json({ error: 'Request not found' });

    request.status = action;
    if (action === 'accepted' && price) {
      request.price = price;
    }

    await mentor.save();
    res.json({ message: `Request ${action} successfully!`, stats: mentor.mentorStats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── JOB PORTAL ─────────────────────────────────────────────────────────────

// Get all jobs (Students & Recruiters)
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Recruiter: Post a Job
app.post('/api/jobs', protect, async (req, res) => {
  try {
    if (req.user.role !== 'recruiter') return res.status(403).json({ error: 'Recruiters only' });
    
    const newJob = await Job.create({
      ...req.body,
      recruiterId: req.user._id
    });
    res.status(201).json(newJob);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student: Apply for a job
app.post('/api/jobs/:jobId/apply', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    // Check if already applied
    const applied = job.applications.find(a => a.studentId.toString() === req.user._id.toString());
    if (applied) return res.status(400).json({ error: 'Already applied' });

    job.applications.push({
      studentId: req.user._id,
      studentName: req.user.name,
      status: 'applied'
    });
    
    await job.save();
    
    // Automatically send opening message if we want to kickstart chat
    await ChatMessage.create({
      jobId: job._id,
      recruiterId: job.recruiterId,
      studentId: req.user._id,
      senderId: req.user._id,
      text: `Hi, I just applied to the ${job.title} position!`
    });
    
    res.json({ message: 'Applied successfully', job });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get chat history for a specific application
app.get('/api/jobs/chat/:jobId/:studentId', protect, async (req, res) => {
  try {
    const messages = await ChatMessage.find({
      jobId: req.params.jobId,
      studentId: req.params.studentId
    }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send a chat message
app.post('/api/jobs/chat', protect, async (req, res) => {
  try {
    const { jobId, studentId, text, recruiterId } = req.body;
    
    const msg = await ChatMessage.create({
      jobId, 
      studentId, 
      recruiterId,
      senderId: req.user._id,
      text
    });
    
    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── MENTORSHIP CHAT ────────────────────────────────────────────────────────

// Get mentorship chat history
app.get('/api/mentorship/chat/:requestId', protect, async (req, res) => {
  try {
    const messages = await MentorshipMessage.find({ requestId: req.params.requestId })
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save mentorship chat message
app.post('/api/mentorship/chat', protect, async (req, res) => {
  try {
    const { requestId, studentId, mentorId, text } = req.body;
    const msg = await MentorshipMessage.create({
      requestId,
      studentId,
      mentorId,
      senderId: req.user._id,
      text
    });
    res.json(msg);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Interview Questions ────────────────────────────────────────────────────────
app.post('/api/interview/evaluate', async (req, res) => {
  try {
    const { question, answer } = req.body;
    
    const evaluation = await evaluateInterview(question, answer);
    
    res.json(evaluation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Socket.IO Real-Time WebRTC Matchmaking ────────────────────────────────────
io.on('connection', (socket) => {
  console.log('⚡ User connected:', socket.id);

  socket.on('join-room', (roomId, userId) => {
    socket.join(roomId);
    console.log(`📡 Peer ${userId} joined room: ${roomId}`);
    // Notify others in the room
    socket.to(roomId).emit('user-connected', userId);
  });

  socket.on('offer', (data) => {
    console.log(`📦 Relay Offer for room: ${data.roomId}`);
    socket.to(data.roomId).emit('offer', data);
  });

  socket.on('answer', (data) => {
    console.log(`📨 Relay Answer for room: ${data.roomId}`);
    socket.to(data.roomId).emit('answer', data);
  });

  socket.on('ice-candidate', (data) => {
    socket.to(data.roomId).emit('ice-candidate', data);
  });

  socket.on('mentor-approved', (data) => {
    console.log(`📡 Broadcast Approval for room: ${data.roomId}`);
    socket.to(data.roomId).emit('mentor-approved', data);
  });

  socket.on('chat-message', (data) => {
    socket.to(data.roomId).emit('chat-message', data);
  });

  // Job Chat
  socket.on('join-job-chat', (chatRoomId) => {
    socket.join(chatRoomId);
    console.log(`📡 User joined job chat: ${chatRoomId}`);
  });

  socket.on('job-chat-message', (data) => {
    // data.room = jobId + '_' + studentId
    socket.to(data.room).emit('job-chat-message', data);
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`\n🚀 ReSkill Server + Socket.IO securely running on http://localhost:${PORT}`);
});
