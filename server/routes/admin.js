import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/authMiddleware.js';
import nodemailer from 'nodemailer';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Middleware to strictly check admin access
const requireAdmin = async (req, res, next) => {
  if (!req.user) {
    console.error('❌ requireAdmin: req.user is missing');
    return res.status(401).json({ error: 'Authentication required' });
  }
  if (req.user.role !== 'admin') {
    console.warn(`⚠️  requireAdmin: Access denied for role: ${req.user.role}`);
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// 1. Get all pending mentors
router.get('/mentors/pending', protect, requireAdmin, async (req, res) => {
  try {
    console.log('📬 Fetching pending mentor applications...');
    const pendingMentors = await User.find({ role: 'mentor', status: 'pending' }).select('-password');
    console.log(`✅ Found ${pendingMentors.length} pending applications.`);
    res.json(pendingMentors);
  } catch (error) {
    console.error('❌ Error fetching pending mentors:', error);
    res.status(500).json({ error: error.message });
  }
});

// 2. Schedule a Video Interview via Ethereal Mail
router.post('/mentors/schedule/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { scheduledDate } = req.body;
    const mentor = await User.findById(req.params.id);
    
    if (!mentor || mentor.role !== 'mentor' || mentor.status !== 'pending') {
      return res.status(404).json({ error: 'Valid pending mentor not found' });
    }

    const roomId = uuidv4();
    mentor.interview.roomId = roomId;
    mentor.interview.scheduledAt = scheduledDate;
    await mentor.save();

    // Create the actual Gmail SMTP transporter using the provided app password
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'adhilaaza@gmail.com',
        pass: 'fwuj thsq hkvy cncm',
      },
    });

    const info = await transporter.sendMail({
      from: '"ReSkill Admin" <adhilaaza@gmail.com>',
      to: mentor.email,
      subject: "Action Required: ReSkill Mentor Video Interview Scheduled",
      html: `
        <h2>Hello ${mentor.name},</h2>
        <p>Your application to become a ReSkill Mentor has been reviewed. To complete your credentialing, we have scheduled a WebRTC Video Verification call.</p>
        <p><strong>Scheduled Time:</strong> ${new Date(scheduledDate).toLocaleString()}</p>
        
        <p><strong>INSTRUCTIONS:</strong></p>
        <ol>
          <li>Log into ReSkill using your registered email: <b>${mentor.email}</b></li>
          <li>At your scheduled time, you will automatically be routed to the secure video chat portal.</li>
          <li>Ensure your webcam and microphone permissions are on.</li>
        </ol>
        <p>Please log in <a href="http://localhost:5173/auth">here</a> at your scheduled time.</p>
        <p>Best,<br/>The ReSkill Administrative Team</p>
      `
    });

    res.json({ 
      message: 'Interview scheduled and live email dispatched!',
      mentor 
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Mark a Mentor as fully Verified from inside the Video Room
router.post('/mentors/verifyByRoom', protect, requireAdmin, async (req, res) => {
  try {
    const { roomId } = req.body;
    const mentor = await User.findOne({ 'interview.roomId': roomId });
    if (!mentor) return res.status(404).json({ error: 'Mentor not found for this room' });

    mentor.status = 'verified';
    mentor.interview = { roomId: null, scheduledAt: null };
    await mentor.save();

    res.json({ message: 'Mentor Successfully Verified!', mentor });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
