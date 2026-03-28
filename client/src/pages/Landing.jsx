import { useNavigate } from 'react-router-dom';
import {
  Brain, Map, Mic2, Video, Target, Briefcase,
  ArrowRight, Sparkles, TrendingUp, Users, Zap, Star
} from 'lucide-react';
import './Landing.css';

const FEATURES = [
  {
    icon: Brain,
    color: '#7c3aed',
    title: 'AI Career Advisor',
    desc: 'Agentic AI powered by live web search. Real market data, trending roles, and real company intel — not cached knowledge.',
    link: '/advisor',
  },
  {
    icon: Map,
    color: '#06d6a0',
    title: '3D Skill Roadmaps',
    desc: 'Interactive 3D visual maps from your current skills to your target role. Nodes, dependencies, milestones — in real depth.',
    link: '/roadmap',
  },
  {
    icon: Mic2,
    color: '#ec4899',
    title: 'Voice Agents',
    desc: 'Practice salary negotiations, career pivots, and tough decisions via natural speech. Available 24/7.',
    link: '/advisor',
  },
  {
    icon: Video,
    color: '#f59e0b',
    title: '1:1 Mentor Calls',
    desc: 'Vetted industry experts. Real humans, real experience. ReSkill handles booking, reminders, and session notes.',
    link: '/mentors',
  },
  {
    icon: Target,
    color: '#0ea5e9',
    title: 'Interview Prep',
    desc: 'AI mock interviews — behavioral, technical, system design. Instant feedback, scoring, and improvement tracking.',
    link: '/interview',
  },
  {
    icon: Briefcase,
    color: '#a78bfa',
    title: 'Jobs & Courses',
    desc: 'Hyper-personalized jobs and courses scored against your roadmap gaps. No generic "you might like this."',
    link: '/jobs',
  },
];

const STATS = [
  { value: '50K+', label: 'Careers Transformed' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '2,400+', label: 'Vetted Mentors' },
  { value: '4.9★', label: 'Average Rating' },
];

const TESTIMONIALS = [
  {
    name: 'Aisha Kumar',
    role: 'Software Engineer @ Google',
    text: 'ReSkill mapped my path from marketing to SWE in 8 months. The 3D roadmap showed me exactly what to learn next. No guesswork.',
    avatar: 'AK',
  },
  {
    name: 'James Okonkwo',
    role: 'ML Engineer @ OpenAI',
    text: 'The AI advisor researched live job postings and told me exactly which PyTorch skills were trending. It felt like having a recruiter friend.',
    avatar: 'JO',
  },
  {
    name: 'Sofia Martínez',
    role: 'CTO @ Fintech Startup',
    text: 'My mentor Sarah on ReSkill helped me negotiate a $40k raise. The session notes she provided were incredible. Worth every penny.',
    avatar: 'SM',
  },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <main className="landing">
      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero__orbs">
          <div className="orb orb--purple" />
          <div className="orb orb--teal" />
          <div className="orb orb--pink" />
        </div>
        <div className="container hero__content">
          <div className="hero__badge animate-fade-up">
            <Sparkles size={13} />
            Powered by Agentic AI + Live Web Search
          </div>
          <h1 className="hero__title font-display animate-fade-up" style={{ animationDelay: '0.1s' }}>
            Your AI Career<br />
            <span className="text-gradient">Co-Pilot</span> is Here
          </h1>
          <p className="hero__subtitle animate-fade-up" style={{ animationDelay: '0.2s' }}>
            Whether you're pivoting industries, climbing the ladder, or breaking into tech from scratch —
            ReSkill gives you the <strong>tools, the intel, and the human connection</strong> to actually get there.
          </p>
          <div className="hero__cta animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <button className="btn btn-primary btn-lg" id="hero-get-started" onClick={() => navigate('/advisor')}>
              <Brain size={18} />
              Talk to Your Advisor
            </button>
            <button className="btn btn-secondary btn-lg" id="hero-roadmap" onClick={() => navigate('/roadmap')}>
              <Map size={18} />
              View My Roadmap
              <ArrowRight size={16} />
            </button>
          </div>

          {/* Floating cards */}
          <div className="hero__floating-cards animate-fade-up" style={{ animationDelay: '0.4s' }}>
            <div className="floating-card floating-card--1">
              <TrendingUp size={16} className="fc-icon" />
              <div>
                <div className="fc-value">+68%</div>
                <div className="fc-label">Salary Increase</div>
              </div>
            </div>
            <div className="floating-card floating-card--2">
              <Zap size={16} className="fc-icon fc-icon--accent" />
              <div>
                <div className="fc-value">8 Months</div>
                <div className="fc-label">Avg. Career Pivot</div>
              </div>
            </div>
            <div className="floating-card floating-card--3">
              <Users size={16} className="fc-icon fc-icon--pink" />
              <div>
                <div className="fc-value">2,400+</div>
                <div className="fc-label">Expert Mentors</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <section className="section-sm">
        <div className="container">
          <div className="stats-grid">
            {STATS.map(({ value, label }) => (
              <div className="stat-item" key={label}>
                <div className="stat-value font-display">{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="divider container" />

      {/* ── Features ────────────────────────────────────────────────────── */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-purple">Everything You Need</span>
            <h2 className="section-title font-display">
              One Platform. <span className="text-gradient">Every Career Move.</span>
            </h2>
            <p className="section-subtitle">
              ReSkill combines the best of AI intelligence, human mentorship, and
              interactive visualization into one seamless experience.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map(({ icon: Icon, color, title, desc, link }) => (
              <div className="feature-card card" key={title} onClick={() => navigate(link)}>
                <div className="feature-card__icon" style={{ '--icon-color': color }}>
                  <Icon size={24} strokeWidth={1.8} />
                </div>
                <h3 className="feature-card__title">{title}</h3>
                <p className="feature-card__desc">{desc}</p>
                <div className="feature-card__arrow">
                  <ArrowRight size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────────────────────────────── */}
      <section className="section testimonials-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-green">Real People. Real Results.</span>
            <h2 className="section-title font-display">
              Stories That <span className="text-gradient-accent">Inspire</span>
            </h2>
          </div>

          <div className="testimonials-grid">
            {TESTIMONIALS.map(({ name, role, text, avatar }) => (
              <div className="testimonial-card card" key={name}>
                <div className="testimonial-card__stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="var(--warning)" stroke="none" />
                  ))}
                </div>
                <p className="testimonial-card__text">"{text}"</p>
                <div className="testimonial-card__author">
                  <div className="testimonial-card__avatar">{avatar}</div>
                  <div>
                    <div className="testimonial-card__name">{name}</div>
                    <div className="testimonial-card__role">{role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────────────────── */}
      <section className="cta-banner section-sm">
        <div className="container">
          <div className="cta-banner__inner">
            <div className="cta-banner__bg" />
            <div className="cta-banner__content">
              <h2 className="cta-banner__title font-display">
                Ready to <span className="text-gradient">ReSkill</span>?
              </h2>
              <p className="cta-banner__subtitle">
                Join 50,000+ professionals who are using AI to build careers they love.
              </p>
              <div className="cta-banner__actions">
                <button className="btn btn-accent btn-lg" id="cta-start-free" onClick={() => navigate('/advisor')}>
                  <Sparkles size={18} />
                  Start for Free
                </button>
                <button className="btn btn-secondary btn-lg" id="cta-mentors" onClick={() => navigate('/mentors')}>
                  <Users size={18} />
                  Meet Our Mentors
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="footer">
        <div className="container footer__inner">
          <div className="navbar__logo">
            <div className="navbar__logo-icon">
              <Zap size={16} strokeWidth={2.5} />
            </div>
            <span className="font-display navbar__logo-text">ReSkill</span>
          </div>
          <p className="footer__copy">© 2025 ReSkill. Built for ambitious humans.</p>
        </div>
      </footer>
    </main>
  );
}
