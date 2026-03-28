import { useState, useEffect } from 'react';
import { Users, Star, Video, Calendar, Clock, ChevronRight } from 'lucide-react';
import axios from 'axios';
import './Mentors.css';

const MENTORS = [
  {
    id: 1, name: 'Sarah Chen', role: 'Staff Engineer @ Google',
    avatar: 'SC', avatarBg: 'linear-gradient(135deg, #7c3aed, #ec4899)',
    expertise: ['System Design', 'Career Growth', 'Interviews'], rating: 4.9, sessions: 312, price: '$120/hr',
    bio: 'Ex-Amazon, 12 years in big tech. I help engineers go from mid to staff level with actionable, specific advice.',
    availability: 'Mon, Wed, Fri',
  },
  {
    id: 2, name: 'Marcus Williams', role: 'Head of ML @ Anthropic',
    avatar: 'MW', avatarBg: 'linear-gradient(135deg, #0ea5e9, #06d6a0)',
    expertise: ['Machine Learning', 'Research', 'LLMs'], rating: 4.8, sessions: 187, price: '$150/hr',
    bio: 'PhD in CS from MIT. I work on frontier AI. I mentor researchers and ML engineers who want to move into cutting-edge AI.',
    availability: 'Tue, Thu',
  },
  {
    id: 3, name: 'Priya Patel', role: 'CTO @ Series-B Fintech',
    avatar: 'PP', avatarBg: 'linear-gradient(135deg, #f59e0b, #ef4444)',
    expertise: ['Leadership',  'Startups', 'Fundraising', 'EM→CTO'], rating: 5.0, sessions: 94, price: '$200/hr',
    bio: 'Built and scaled 3 engineering teams from 0 to 50+. I help EMs and VPs navigate the path to executive leadership.',
    availability: 'Weekends',
  },
  {
    id: 4, name: 'Alex Kim', role: 'Senior SWE @ Stripe',
    avatar: 'AK', avatarBg: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
    expertise: ['Backend', 'Payments', 'Go', 'Reliability'], rating: 4.7, sessions: 256, price: '$100/hr',
    bio: 'Fintech payments expert. I help backend engineers build resilient, scalable systems and ace technical interviews at top companies.',
    availability: 'Mon–Fri',
  },
];

function StarRating({ rating }) {
  return (
    <div className="star-rating">
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={13}
          fill={i < Math.floor(rating) ? 'var(--warning)' : 'none'}
          stroke={i < Math.floor(rating) ? 'var(--warning)' : 'var(--text-muted)'}
          strokeWidth={1.5}
        />
      ))}
      <span className="star-rating__value">{rating}</span>
    </div>
  );
}

export default function Mentors() {
  const [selected, setSelected] = useState(null);
  const [booked, setBooked] = useState(null);

  const book = (mentor) => {
    setBooked(mentor);
    setTimeout(() => setBooked(null), 4000);
  };

  return (
    <main className="mentors-page">
      <div className="mentors-hero">
        <div className="container mentors-hero__inner">
          <div className="page-icon-sm" style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}>
            <Users size={18} />
          </div>
          <div>
            <h1 className="font-display mentors-title">1:1 Expert Mentors</h1>
            <p className="mentors-subtitle">Vetted industry professionals · Real humans · Real experience · Zoom sessions</p>
          </div>
        </div>
      </div>

      {booked && (
        <div className="booking-toast animate-fade-up">
          ✅ Session requested with <strong>{booked.name}</strong>! Check your email for confirmation.
        </div>
      )}

      <div className="container mentors-body">
        <div className="mentors-grid">
          {MENTORS.map(mentor => (
            <div
              className={`mentor-card card ${selected?.id === mentor.id ? 'mentor-card--selected' : ''}`}
              key={mentor.id}
              onClick={() => setSelected(selected?.id === mentor.id ? null : mentor)}
            >
              <div className="mentor-card__header">
                <div className="mentor-avatar" style={{ background: mentor.avatarBg }}>
                  {mentor.avatar}
                </div>
                <div className="mentor-info">
                  <h3 className="mentor-name">{mentor.name}</h3>
                  <p className="mentor-role">{mentor.role}</p>
                  <StarRating rating={mentor.rating} />
                </div>
                <div className="mentor-price">{mentor.price}</div>
              </div>

              <p className="mentor-bio">{mentor.bio}</p>

              <div className="mentor-tags">
                {mentor.expertise.map(e => (
                  <span key={e} className="badge badge-purple">{e}</span>
                ))}
              </div>

              <div className="mentor-meta">
                <span className="mentor-meta__item">
                  <Video size={13} /> {mentor.sessions} sessions
                </span>
                <span className="mentor-meta__item">
                  <Clock size={13} /> {mentor.availability}
                </span>
              </div>

              <div className="mentor-card__actions">
                <button
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={e => { e.stopPropagation(); book(mentor); }}
                  id={`book-mentor-${mentor.id}`}
                >
                  <Calendar size={15} />
                  Book Session
                </button>
                <button className="btn btn-secondary" style={{ width: 42, padding: 0, justifyContent: 'center', flexShrink: 0 }}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mentors-cta card">
          <div className="mentors-cta__glow" />
          <div className="mentors-cta__content">
            <h3 className="font-display mentors-cta__title">Can't find the right mentor?</h3>
            <p className="mentors-cta__desc">Tell us your goals and we'll match you with the perfect mentor from our vetted network of 2,400+ experts.</p>
            <button className="btn btn-accent btn-lg" id="mentor-matching-cta">
              <Users size={18} />
              Get Matched by AI
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
