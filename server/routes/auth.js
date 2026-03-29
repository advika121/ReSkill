import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'reskill_super_secret_key_2026';

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    let user = await User.findOne({ email });
    if (user) {
        return res.status(400).json({ error: 'Email already exists' });
    }

    const { expertise, experience } = req.body;
    
    user = new User({ 
      name, 
      email, 
      password, 
      role: role || 'student',
      status: role === 'mentor' ? 'pending' : 'verified',
      mentorDetails: role === 'mentor' ? { expertise, experience } : undefined
    });

    await user.save();

    if (user.role === 'mentor') {
      return res.status(201).json({ 
        pending: true, 
        message: 'Application received! You will be emailed a verification interview link shortly.' 
      });
    }

    const token = jwt.sign({ id: user._id, role: user.role, status: user.status }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name, email, role: user.role, status: user.status } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    // Handle Mentor Pending Flow
    if (user.role === 'mentor' && user.status === 'pending') {
       if (!user.interview || !user.interview.roomId) {
         return res.status(403).json({ error: 'Your mentor application is still under review by our administrators. Please wait for the scheduling email.' });
       }
       // If they have an interview room, let them log in but ONLY with 'pending' status
    }

    const token = jwt.sign({ id: user._id, role: user.role, status: user.status }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { 
        id: user._id, 
        name: user.name, 
        email: user.email, 
        role: user.role, 
        status: user.status,
        roomId: user.interview?.roomId || null 
      } 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
