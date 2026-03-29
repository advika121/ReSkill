import mongoose from 'mongoose';
import User from './models/User.js';
import dotenv from 'dotenv';
dotenv.config();

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/reskill')
  .then(async () => {
    const admin = await User.findOne({ email: 'admin@reskill.ai' });
    console.log('--- ADMIN STATUS ---');
    console.log(admin ? `Admin Found: ${admin.email}, Role: ${admin.role}, Status: ${admin.status}` : 'Admin NOT found');
    
    const pendingMentors = await User.find({ role: 'mentor', status: 'pending' });
    console.log('\n--- PENDING MENTORS ---');
    console.log(`Count: ${pendingMentors.length}`);
    pendingMentors.forEach(m => {
       console.log(`- ${m.name} (${m.email}): Status: ${m.status}, Details: ${JSON.stringify(m.mentorDetails)}`);
    });
    
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
