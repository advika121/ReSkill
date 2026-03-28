import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Advisor from './pages/Advisor';
import Roadmap from './pages/Roadmap';
import Jobs from './pages/Jobs';
import Mentors from './pages/Mentors';
import Interview from './pages/Interview';
import './App.css';

export default function App() {
  return (
    <div className="app-wrapper">
      <Navbar />
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/advisor"   element={<Advisor />} />
        <Route path="/roadmap"   element={<Roadmap />} />
        <Route path="/jobs"      element={<Jobs />} />
        <Route path="/mentors"   element={<Mentors />} />
        <Route path="/interview" element={<Interview />} />
      </Routes>
    </div>
  );
}
