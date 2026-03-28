import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Brain, Map, Briefcase, Users, Mic2, Target, Menu, X, Zap } from 'lucide-react';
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
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
        </ul>

        {/* CTA */}
        <div className="navbar__actions">
          <button className="btn btn-primary btn-sm" id="navbar-cta">
            <Mic2 size={14} />
            Voice Coach
          </button>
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
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
        </div>
      )}
    </nav>
  );
}
