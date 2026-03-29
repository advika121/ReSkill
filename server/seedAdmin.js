import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/reskill')
  .then(async () => {
    console.log('Connected to DB...');
    const hash = await bcrypt.hash('admin123', 12);
    
    await User.findOneAndUpdate(
      { email: 'admin@reskill.ai' },
      { 
        name: 'System Admin', 
        email: 'admin@reskill.ai', 
        password: hash, 
        role: 'admin', 
        status: 'verified' 
      },
      { upsert: true, new: true }
    );
    
    console.log('✅ Default Admin Account created!');
    console.log('--------------------------------');
    console.log('Email: admin@reskill.ai');
    console.log('Password: admin123');
    console.log('--------------------------------');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Error seeding admin:', err);
    process.exit(1);
  });
