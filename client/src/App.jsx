import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Advisor from './pages/Advisor';
import Roadmap from './pages/Roadmap';
import Jobs from './pages/Jobs';
import Mentors from './pages/Mentors';
import Interview from './pages/Interview';
import Auth from './pages/Auth';
import MentorDashboard from './pages/MentorDashboard';
import CourseNode from './pages/CourseNode';
import AdminDashboard from './pages/AdminDashboard';
import InterviewRoom from './pages/InterviewRoom';
import MentorshipRoom from './pages/MentorshipRoom';
import RecruiterDashboard from './pages/RecruiterDashboard';
import JobChat from './pages/JobChat';
import MentorshipChat from './pages/MentorshipChat';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import './App.css';

export default function App() {
  return (
    <AuthProvider>
      <div className="app-wrapper">
        <Navbar />
        <Routes>
          <Route path="/"          element={<Landing />} />
          <Route path="/auth"      element={<Auth />} />
          <Route path="/mentor-dashboard" element={<ProtectedRoute allowedRoles={['mentor']}><MentorDashboard /></ProtectedRoute>} />
          <Route path="/advisor"   element={<ProtectedRoute allowedRoles={['student']}><Advisor /></ProtectedRoute>} />
          <Route path="/roadmap"   element={<Roadmap />} />
          <Route path="/roadmap/learn/:nodeId" element={<ProtectedRoute allowedRoles={['student']}><CourseNode /></ProtectedRoute>} />
          <Route path="/jobs"      element={<Jobs />} />
          <Route path="/mentors"   element={<Mentors />} />
          <Route path="/interview" element={<ProtectedRoute allowedRoles={['student']}><Interview /></ProtectedRoute>} />
          <Route path="/admin"     element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/interview/:roomId" element={<ProtectedRoute allowedRoles={['admin', 'mentor']}><InterviewRoom /></ProtectedRoute>} />
          <Route path="/mentorship-room/:roomId" element={<ProtectedRoute allowedRoles={['student', 'mentor']}><MentorshipRoom /></ProtectedRoute>} />
          <Route path="/recruiter-dashboard" element={<ProtectedRoute allowedRoles={['recruiter']}><RecruiterDashboard /></ProtectedRoute>} />
          <Route path="/job-chat/:jobId/:studentId" element={<ProtectedRoute allowedRoles={['student', 'recruiter']}><JobChat /></ProtectedRoute>} />
          <Route path="/mentorship-chat/:requestId" element={<ProtectedRoute allowedRoles={['student', 'mentor']}><MentorshipChat /></ProtectedRoute>} />
        </Routes>
      </div>
    </AuthProvider>
  );
}
