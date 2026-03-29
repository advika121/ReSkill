import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Brain, Map, Briefcase, Users, Mic2, Target, Menu, X, Zap, LogOut, LogIn, ShieldCheck, LayoutDashboard, BriefcaseBusiness } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/advisor',   label: 'AI Advisor',  icon: Brain },
  { to: '/roadmap',   label: 'Roadmap',     icon: Map },
  { to: '/jobs',      label: 'Jobs',        icon: Briefcase },
  { to: '/mentors',   label: 'Mentors',     icon: Users },
  { to: '/interview', label: 'Interview',   icon: Target },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleAuthAction = () => {
    if (user) {
      logout();
      navigate('/');
    } else {
      navigate('/auth');
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [location]);

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        {/* Logo */}
        <NavLink to="/" className="navbar__logo">
          <div className="navbar__logo-icon">
            <Zap size={18} strokeWidth={2.5} />
          </div>
          <span className="font-display navbar__logo-text">ReSkill</span>
        </NavLink>

        {/* Desktop Nav */}
        <ul className="navbar__links">
          {user?.role !== 'mentor' && user?.role !== 'recruiter' && NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                <Icon size={15} strokeWidth={2} />
                {label}
              </NavLink>
            </li>
          ))}
          
          {/* Admin Specific Link */}
          {user?.role === 'admin' && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active text-primary' : 'text-primary'}`}>
                <ShieldCheck size={15} strokeWidth={2} />
                Admin Console
              </NavLink>
            </li>
          )}

          {/* Mentor Specific Link */}
          {user?.role === 'mentor' && user?.status === 'verified' && (
            <li>
              <NavLink to="/mentor-dashboard" className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active text-indigo-400' : 'text-indigo-400'}`}>
                <LayoutDashboard size={15} strokeWidth={2} />
                Mentor Hub
              </NavLink>
            </li>
          )}

          {/* Recruiter Specific Link */}
          {user?.role === 'recruiter' && (
            <li>
              <NavLink to="/recruiter-dashboard" className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active text-emerald-400' : 'text-emerald-400'}`}>
                <BriefcaseBusiness size={15} strokeWidth={2} />
                Recruiter Hub
              </NavLink>
            </li>
          )}
        </ul>

        {/* CTA */}
        <div className="navbar__actions flex items-center gap-3">
          <button className="btn btn-primary btn-sm" id="navbar-cta">
            <Mic2 size={14} />
            Voice Coach
          </button>
          {user ? (
            <button className="btn btn-secondary btn-sm" onClick={handleAuthAction}>
              <LogOut size={14} />
              Logout
            </button>
          ) : (
            <button className="btn btn-secondary btn-sm" onClick={handleAuthAction}>
              <LogIn size={14} />
              Login
            </button>
          )}
          <button
            className="navbar__hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="navbar__mobile">
          {user?.role !== 'mentor' && NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`
              }
            >
              <Icon size={18} strokeWidth={2} />
              {label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink to="/admin" className="navbar__mobile-link text-primary">
              <ShieldCheck size={18} strokeWidth={2} /> Admin Console
            </NavLink>
          )}
          {user?.role === 'mentor' && user?.status === 'verified' && (
            <NavLink to="/mentor-dashboard" className="navbar__mobile-link text-indigo-400">
              <LayoutDashboard size={18} strokeWidth={2} /> Mentor Hub
            </NavLink>
          )}
          {user?.role === 'recruiter' && (
            <NavLink to="/recruiter-dashboard" className="navbar__mobile-link text-emerald-400">
              <BriefcaseBusiness size={18} strokeWidth={2} /> Recruiter Hub
            </NavLink>
          )}
        </div>
      )}
    </nav>
  );
}
