import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, User, Lock, Mail, ArrowRight } from 'lucide-react';
import './Auth.css';

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'student', expertise: '', experience: '' });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    try {
      const res = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      if (data.pending) {
         setSuccessMsg(data.message);
         // Do not login. Wait here.
         return;
      }

      login(data.user, data.token);
      
      // Navigate based on verified role & routing logic
      if (data.user.role === 'mentor') {
        if (data.user.status === 'pending' && data.user.roomId) {
           navigate(`/interview/${data.user.roomId}`);
        } else {
           navigate('/mentor-dashboard');
        }
      } else if (data.user.role === 'recruiter') {
        navigate('/recruiter-dashboard');
      } else {
        navigate('/advisor'); 
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container section">
      <div className="auth-card glass border-subtle">
        <div className="auth-header text-center">
          <div className="auth-logo mx-auto">
            <Bot size={36} className="text-primary" />
          </div>
          <h2 className="font-display text-gradient mb-2 mt-4 text-3xl font-bold">
            {isLogin ? 'Welcome Back' : 'Join ReSkill'}
          </h2>
          <p className="text-secondary text-sm">
            {isLogin ? 'Sign in to continue your roadmap' : 'Create an account to unlock AI career guidance'}
          </p>
        </div>

        {error && <div className="auth-error text-danger font-semibold bg-danger/10 p-3 rounded-lg text-sm mb-4 border border-danger/20">{error}</div>}
        {successMsg && <div className="text-emerald-400 font-semibold bg-emerald-500/10 p-4 rounded-lg text-sm mb-4 border border-emerald-500/20 shadow-lg shadow-emerald-500/5">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="auth-form mt-4">
          {!isLogin && (
            <>
              <div className="input-group">
                <User size={18} className="input-icon" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="input with-icon"
                  required={!isLogin}
                />
              </div>

              {/* Role Selector */}
              <div className="flex gap-6 mt-4 justify-center">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input 
                    type="radio" 
                    name="role" 
                    value="student" 
                    checked={formData.role === 'student'} 
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    className="accent-primary"
                  />
                  <span>Student / Seeker</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input 
                    type="radio" 
                    name="role" 
                    value="mentor" 
                    checked={formData.role === 'mentor'} 
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    className="accent-primary"
                  />
                  <span>Mentor</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input 
                    type="radio" 
                    name="role" 
                    value="recruiter" 
                    checked={formData.role === 'recruiter'} 
                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                    className="accent-primary"
                  />
                  <span>Recruiter</span>
                </label>
              </div>
              {/* Extended Mentor Details */}
              {formData.role === 'mentor' && (
                <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20 animate-fade-in flex flex-col gap-4">
                   <p className="text-xs text-primary font-semibold uppercase tracking-wider">Mentor Credentials</p>
                   <div className="input-group">
                      <input
                        type="text"
                        placeholder="What is your primary expertise? (e.g. System Design)"
                        value={formData.expertise}
                        onChange={e => setFormData({ ...formData, expertise: e.target.value })}
                        className="input text-sm"
                        required
                      />
                   </div>
                   <div className="input-group">
                      <input
                        type="text"
                        placeholder="Years of professional experience (e.g. 5+ years @ Microsoft)"
                        value={formData.experience}
                        onChange={e => setFormData({ ...formData, experience: e.target.value })}
                        className="input text-sm"
                        required
                      />
                   </div>
                </div>
              )}
            </>
          )}
          
          <div className="input-group mt-4">
            <Mail size={18} className="input-icon" />
            <input
              type="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="input with-icon"
              required
            />
          </div>

          <div className="input-group mt-4">
            <Lock size={18} className="input-icon" />
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={e => setFormData({ ...formData, password: e.target.value })}
              className="input with-icon"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-full mt-8 justify-center" disabled={isLoading}>
            {isLoading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="auth-footer text-center mt-6">
          <p className="text-muted text-sm border-t border-subtle pt-6">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              type="button"
              className="text-primary ml-2 hover-underline font-semibold"
            >
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
