import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, Star, Video, Calendar, Clock,
  ChevronRight, CheckCircle, Sparkles,
  Briefcase, CreditCard, XCircle, Send, Loader2
} from 'lucide-react';
import axios from 'axios';

/* ─── helper: get a stable ID regardless of _id vs id ─── */
const mid = (m) => m?._id || m?.id || '';

/* ─── Inline styles ─── */
const S = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

  :root {
    --mn-bg:      #05050f;
    --mn-panel:   #0a0a1c;
    --mn-surface: #0f0f24;
    --mn-border:  rgba(255,255,255,0.07);
    --mn-accent:  #7c6bff;
    --mn-emerald: #00d9a3;
    --mn-amber:   #f59e0b;
    --mn-danger:  #ff4d6d;
    --mn-text:    #ede9ff;
    --mn-muted:   rgba(237,233,255,0.38);
    --mn-fd: 'Syne', sans-serif;
    --mn-fb: 'DM Sans', sans-serif;
  }

  .mn-root {
    min-height: 100vh;
    padding-top: 72px;
    background: var(--mn-bg);
    font-family: var(--mn-fb);
    color: var(--mn-text);
    position: relative;
    overflow-x: hidden;
  }

  /* Ambient glows */
  .mn-root::before {
    content: '';
    position: fixed; top: -250px; left: -200px;
    width: 700px; height: 700px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,107,255,0.05) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }
  .mn-root::after {
    content: '';
    position: fixed; bottom: -200px; right: -150px;
    width: 600px; height: 600px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,217,163,0.04) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }

  /* ── Hero ── */
  .mn-hero {
    position: relative; z-index: 1;
    padding: 56px 24px 44px;
    text-align: center;
    border-bottom: 1px solid var(--mn-border);
    background: rgba(5,5,15,0.6);
    backdrop-filter: blur(10px);
  }
  .mn-hero-tag {
    display: inline-flex; align-items: center; gap: 8px;
    font-family: var(--mn-fd); font-size: 0.62rem; font-weight: 700;
    letter-spacing: 0.2em; text-transform: uppercase; color: var(--mn-accent);
    background: rgba(124,107,255,0.08); border: 1px solid rgba(124,107,255,0.2);
    padding: 6px 16px; border-radius: 20px; margin-bottom: 20px;
  }
  .mn-hero-title {
    font-family: var(--mn-fd); font-size: clamp(2rem, 4vw, 3rem);
    font-weight: 800; letter-spacing: -0.03em; line-height: 1.1; margin-bottom: 14px;
  }
  .mn-hero-title span {
    background: linear-gradient(135deg, var(--mn-accent), #a78bfa, var(--mn-emerald));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .mn-hero-sub {
    font-size: 0.95rem; color: var(--mn-muted); line-height: 1.7;
    max-width: 520px; margin: 0 auto; font-weight: 300;
  }
  .mn-hero-stats {
    display: flex; align-items: center; justify-content: center;
    gap: 32px; margin-top: 32px; flex-wrap: wrap;
  }
  .mn-hero-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .mn-hero-stat-val {
    font-family: var(--mn-fd); font-size: 1.5rem; font-weight: 800; color: var(--mn-text);
  }
  .mn-hero-stat-label { font-size: 0.72rem; color: var(--mn-muted); letter-spacing: 0.05em; }
  .mn-hero-stat-sep { width: 1px; height: 32px; background: var(--mn-border); }

  /* ── Body ── */
  .mn-body {
    position: relative; z-index: 1;
    max-width: 1200px; margin: 0 auto;
    padding: 48px 24px 80px;
  }

  /* ── Toast ── */
  .mn-toast {
    position: fixed; top: 90px; right: 24px; z-index: 100;
    display: flex; align-items: center; gap: 12px;
    padding: 14px 20px; border-radius: 14px;
    background: rgba(0,217,163,0.1); border: 1px solid rgba(0,217,163,0.3);
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    backdrop-filter: blur(16px);
    font-size: 0.875rem; color: var(--mn-emerald);
    animation: mnSlideIn 0.3s cubic-bezier(0.34,1.56,0.64,1);
    max-width: 360px;
  }
  .mn-toast strong { color: var(--mn-text); }
  @keyframes mnSlideIn {
    from { opacity: 0; transform: translateX(20px); }
    to   { opacity: 1; transform: translateX(0); }
  }

  /* ── Section head ── */
  .mn-section-head {
    display: flex; align-items: center; gap: 12px; margin-bottom: 24px;
  }
  .mn-section-label {
    font-family: var(--mn-fd); font-size: 0.6rem; font-weight: 700;
    letter-spacing: 0.2em; text-transform: uppercase; color: var(--mn-accent);
    white-space: nowrap;
  }
  .mn-section-line { flex: 1; height: 1px; background: linear-gradient(90deg, rgba(124,107,255,0.2), transparent); }
  .mn-section-count {
    font-family: var(--mn-fd); font-size: 0.68rem; font-weight: 700; color: var(--mn-muted);
    background: rgba(255,255,255,0.05); border: 1px solid var(--mn-border);
    padding: 3px 10px; border-radius: 6px;
  }

  /* ── My Requests ── */
  .mn-requests { display: flex; flex-direction: column; gap: 10px; margin-bottom: 52px; }

  .mn-req-card {
    display: flex; align-items: center; justify-content: space-between; gap: 16px;
    padding: 16px 20px; border-radius: 14px;
    background: var(--mn-panel); border: 1px solid var(--mn-border);
    transition: border-color 0.2s;
    flex-wrap: wrap;
  }
  .mn-req-card:hover { border-color: rgba(124,107,255,0.22); }

  .mn-req-left { display: flex; align-items: center; gap: 14px; }
  .mn-req-avatar {
    width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
    background: linear-gradient(135deg, rgba(124,107,255,0.2), rgba(167,139,250,0.08));
    border: 1px solid rgba(124,107,255,0.22);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--mn-fd); font-size: 0.82rem; font-weight: 800; color: var(--mn-accent);
    text-transform: uppercase;
  }
  .mn-req-name { font-family: var(--mn-fd); font-size: 0.88rem; font-weight: 700; margin-bottom: 3px; }
  .mn-req-topic {
    font-size: 0.74rem; color: var(--mn-muted);
    display: flex; align-items: center; gap: 5px;
  }

  .mn-req-right { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }

  .mn-pill {
    display: inline-flex; align-items: center; gap: 6px;
    font-family: var(--mn-fd); font-size: 0.6rem; font-weight: 700;
    letter-spacing: 0.1em; text-transform: uppercase;
    padding: 5px 12px; border-radius: 7px; border: 1px solid;
  }
  .mn-pill.pending { background: rgba(245,158,11,0.08); color: var(--mn-amber); border-color: rgba(245,158,11,0.2); }
  .mn-pill.paid    { background: rgba(0,217,163,0.08);  color: var(--mn-emerald); border-color: rgba(0,217,163,0.2); }
  .mn-pill.declined{ background: rgba(255,77,109,0.08); color: var(--mn-danger);  border-color: rgba(255,77,109,0.2); }

  .mn-price-tag {
    font-family: var(--mn-fd); font-size: 1.1rem; font-weight: 800; color: var(--mn-text);
  }
  .mn-pay-btn {
    display: flex; align-items: center; gap: 7px;
    padding: 9px 20px; border-radius: 10px; border: none; cursor: pointer;
    font-family: var(--mn-fd); font-size: 0.7rem; font-weight: 800;
    letter-spacing: 0.08em; text-transform: uppercase;
    background: linear-gradient(135deg, var(--mn-accent), #a78bfa);
    color: #fff; box-shadow: 0 0 18px rgba(124,107,255,0.32);
    transition: all 0.2s;
  }
  .mn-pay-btn:hover { box-shadow: 0 0 30px rgba(124,107,255,0.55); transform: translateY(-1px); }

  /* ── Mentor grid ── */
  .mn-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    margin-bottom: 52px;
  }

  /* ── Mentor card ── */
  .mn-card {
    position: relative;
    border-radius: 20px;
    background: var(--mn-panel);
    border: 1px solid var(--mn-border);
    padding: 24px;
    display: flex; flex-direction: column; gap: 0;
    transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s;
    overflow: hidden;
  }
  .mn-card:hover {
    border-color: rgba(124,107,255,0.3);
    box-shadow: 0 12px 48px rgba(0,0,0,0.4);
    transform: translateY(-3px);
  }
  /* top corner glow */
  .mn-card-glow {
    position: absolute; top: -40px; right: -40px;
    width: 130px; height: 130px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,107,255,0.1) 0%, transparent 70%);
    pointer-events: none;
  }

  .mn-card-header {
    display: flex; align-items: flex-start; gap: 14px; margin-bottom: 16px;
  }
  .mn-avatar {
    width: 52px; height: 52px; border-radius: 14px; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center;
    font-family: var(--mn-fd); font-size: 1rem; font-weight: 800; color: #fff;
    letter-spacing: -0.02em;
  }
  .mn-card-meta { flex: 1; min-width: 0; }
  .mn-name { font-family: var(--mn-fd); font-size: 1rem; font-weight: 800; letter-spacing: -0.01em; margin-bottom: 3px; }
  .mn-role { font-size: 0.76rem; color: var(--mn-muted); margin-bottom: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mn-rating {
    display: flex; align-items: center; gap: 5px;
    font-family: var(--mn-fd); font-size: 0.72rem; font-weight: 700; color: var(--mn-amber);
  }
  .mn-sessions { color: var(--mn-muted); font-weight: 400; font-size: 0.7rem; }
  .mn-price-badge {
    font-family: var(--mn-fd); font-size: 0.82rem; font-weight: 800;
    color: var(--mn-text); white-space: nowrap;
    background: rgba(255,255,255,0.05); border: 1px solid var(--mn-border);
    padding: 5px 12px; border-radius: 8px; flex-shrink: 0;
    align-self: flex-start;
  }

  .mn-avail {
    display: flex; align-items: center; gap: 6px;
    font-size: 0.72rem; color: var(--mn-muted);
    margin-bottom: 12px;
  }
  .mn-avail-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: var(--mn-emerald); box-shadow: 0 0 6px var(--mn-emerald);
  }

  .mn-bio {
    font-size: 0.84rem; color: rgba(237,233,255,0.62);
    line-height: 1.7; margin-bottom: 16px; font-weight: 300;
  }

  .mn-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px; }
  .mn-tag {
    font-family: var(--mn-fd); font-size: 0.58rem; font-weight: 700;
    letter-spacing: 0.1em; text-transform: uppercase;
    padding: 4px 10px; border-radius: 6px;
    background: rgba(124,107,255,0.08); border: 1px solid rgba(124,107,255,0.18);
    color: var(--mn-accent);
  }

  /* Booking form inside card */
  .mn-book-form { margin-top: auto; display: flex; flex-direction: column; gap: 10px; border-top: 1px solid var(--mn-border); padding-top: 20px; }

  .mn-topic-input {
    width: 100%; padding: 11px 14px;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.1);
    border-radius: 10px; color: var(--mn-text);
    font-family: var(--mn-fb); font-size: 0.84rem;
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
    box-sizing: border-box;
  }
  .mn-topic-input::placeholder { color: var(--mn-muted); }
  .mn-topic-input:focus {
    border-color: var(--mn-accent);
    box-shadow: 0 0 0 3px rgba(124,107,255,0.1);
  }

  .mn-price-adj {
    width: 24px; height: 24px; border-radius: 50%; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; font-weight: bold; transition: 0.2s;
  }
  .mn-price-adj:hover { background: var(--mn-accent); color: #fff; border-color: var(--mn-accent); }
  .mn-price-disp { min-width: 40px; text-align: center; font-size: 1.1rem; font-family: var(--mn-fd); font-weight: 800; }

  .mn-book-btn {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; padding: 12px 16px;
    border-radius: 11px; border: none; cursor: pointer;
    font-family: var(--mn-fd); font-size: 0.72rem; font-weight: 800;
    letter-spacing: 0.1em; text-transform: uppercase;
    background: linear-gradient(135deg, var(--mn-accent), #a78bfa);
    color: #fff;
    box-shadow: 0 0 18px rgba(124,107,255,0.25);
    transition: all 0.2s;
    position: relative; z-index: 1;
  }
  .mn-book-btn:hover:not(:disabled) {
    box-shadow: 0 0 30px rgba(124,107,255,0.5); transform: translateY(-1px);
  }
  .mn-book-btn:disabled { opacity: 0.4; cursor: not-allowed; box-shadow: none; transform: none; }
  .mn-btn-spin { animation: mnSpin 0.9s linear infinite; }
  @keyframes mnSpin { to { transform: rotate(360deg); } }

  /* ── CTA strip ── */
  .mn-cta {
    position: relative; overflow: hidden;
    border-radius: 20px;
    background: var(--mn-panel);
    border: 1px solid rgba(124,107,255,0.2);
    padding: 40px 48px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 24px; flex-wrap: wrap;
    box-shadow: 0 0 60px rgba(124,107,255,0.06);
  }
  .mn-cta-glow {
    position: absolute; top: -60px; right: -60px;
    width: 220px; height: 220px; border-radius: 50%;
    background: radial-gradient(circle, rgba(124,107,255,0.12) 0%, transparent 70%);
    pointer-events: none;
  }
  .mn-cta-text { position: relative; z-index: 1; }
  .mn-cta-title {
    font-family: var(--mn-fd); font-size: 1.3rem; font-weight: 800;
    letter-spacing: -0.02em; margin-bottom: 8px;
  }
  .mn-cta-sub { font-size: 0.875rem; color: var(--mn-muted); line-height: 1.65; max-width: 380px; }
  .mn-cta-btn {
    display: flex; align-items: center; gap: 9px;
    padding: 14px 28px; border-radius: 12px; border: none; cursor: pointer;
    font-family: var(--mn-fd); font-size: 0.75rem; font-weight: 800;
    letter-spacing: 0.08em; text-transform: uppercase;
    background: linear-gradient(135deg, var(--mn-accent), #a78bfa);
    color: #fff; box-shadow: 0 0 24px rgba(124,107,255,0.35);
    transition: all 0.2s; position: relative; z-index: 1; white-space: nowrap;
  }
  .mn-cta-btn:hover { box-shadow: 0 0 40px rgba(124,107,255,0.6); transform: translateY(-1px); }

  /* Loading / empty */
  .mn-loading {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: 14px; padding: 100px 24px;
    color: var(--mn-muted); font-size: 0.875rem;
  }
  .mn-loading svg { animation: mnSpin 1s linear infinite; color: var(--mn-accent); }

  @media (max-width: 640px) {
    .mn-cta { padding: 28px 24px; }
    .mn-hero-stats { gap: 20px; }
  }
`;

/* ─── Star rating ─── */
function Stars({ rating = 4.8 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i} size={12}
          fill={i < Math.floor(rating) ? '#f59e0b' : 'none'}
          stroke={i < Math.floor(rating) ? '#f59e0b' : 'rgba(237,233,255,0.2)'}
          strokeWidth={1.5}
        />
      ))}
      <span style={{ fontFamily: "'Syne',sans-serif", fontSize: '0.72rem', fontWeight: 700, color: '#f59e0b', marginLeft: 2 }}>{rating}</span>
    </div>
  );
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg,#7c3aed,#ec4899)',
  'linear-gradient(135deg,#0ea5e9,#06d6a0)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#a78bfa,#7c3aed)',
  'linear-gradient(135deg,#10b981,#0ea5e9)',
];

export default function Mentors() {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booked, setBooked] = useState(null);
  const [topics, setTopics] = useState({});
  const [prices, setPrices] = useState({});
  const [sending, setSending] = useState({});
  const [myRequests, setMyRequests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchMentors();
    fetchMyRequests();
  }, []);

  const fetchMentors = async () => {
    try {
      const { data } = await axios.get('/api/mentors');
      setMentors(data);
    } catch (err) {
      console.error('Fetch mentors:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRequests = async () => {
    try {
      const token = localStorage.getItem('reskill_token');
      if (!token) return;
      const { data } = await axios.get('/api/student/requests', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyRequests(data);
    } catch (err) {
      console.error('Fetch requests:', err);
    }
  };

  /* ── Payment ── */
  const loadRazorpay = () => new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

  const handlePayment = async (req) => {
    const ok = await loadRazorpay();
    if (!ok) return alert('Razorpay SDK failed to load.');
    try {
      const token = localStorage.getItem('reskill_token');
      const { data: order } = await axios.post('/api/payment/create-order',
        { mentorId: req.mentorId, requestId: req._id, amount: req.price },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const options = {
        key: 'rzp_test_SWm0u54LyJkZDr',
        amount: order.amount, currency: order.currency,
        name: 'ReSkill Mentorship',
        description: `Session with ${req.mentorName}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            await axios.post('/api/payment/verify-signature',
              { ...response, mentorId: req.mentorId, requestId: req._id },
              { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchMyRequests();
          } catch { alert('Payment verification failed.'); }
        },
        prefill: { name: localStorage.getItem('user_name'), email: localStorage.getItem('user_email') },
        theme: { color: '#7c6bff' },
      };
      new window.Razorpay(options).open();
    } catch (err) {
      alert('Payment init failed: ' + (err.response?.data?.error || err.message));
    }
  };

  /* ── Book / Connect ──
     FIX: use mid(mentor) as the key everywhere, never toggle selected state,
          stop propagation on every interactive element inside the card.        */
  const book = async (mentor) => {
    const id = mid(mentor);                          // stable ID
    const token = localStorage.getItem('reskill_token');
    if (!token) return alert('Please log in to request a mentor.');

    const topic = (topics[id] || '').trim() || 'General Career Guidance';
    const price = prices[id] || 100;

    setSending(prev => ({ ...prev, [id]: true }));
    try {
      await axios.post(
        `/api/mentors/connect/${id}`,
        { topic, price },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBooked(mentor);
      /* clear that mentor's topic input */
      setTopics(prev => ({ ...prev, [id]: '' }));
      fetchMyRequests();
      setTimeout(() => setBooked(null), 4500);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to send request.');
    } finally {
      setSending(prev => ({ ...prev, [id]: false }));
    }
  };

  if (loading) {
    return (
      <>
        <style>{S}</style>
        <div className="mn-root">
          <div className="mn-loading"><Loader2 size={32} /> Loading mentors...</div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{S}</style>
      <div className="mn-root">

        {/* Toast */}
        {booked && (
          <div className="mn-toast">
            <CheckCircle size={18} />
            Request sent to <strong>{booked.name}</strong>! They'll review and respond shortly.
          </div>
        )}

        {/* Hero */}
        <div className="mn-hero">
          <div className="mn-hero-tag"><Users size={13} /> Expert Mentors</div>
          <h1 className="mn-hero-title">
            Learn from the <span>best in the industry</span>
          </h1>
          <p className="mn-hero-sub">
            Vetted professionals from top companies. Real mentorship, real results — 1:1 virtual sessions.
          </p>
          <div className="mn-hero-stats">
            <div className="mn-hero-stat">
              <div className="mn-hero-stat-val">2,400+</div>
              <div className="mn-hero-stat-label">Expert Mentors</div>
            </div>
            <div className="mn-hero-stat-sep" />
            <div className="mn-hero-stat">
              <div className="mn-hero-stat-val">18k+</div>
              <div className="mn-hero-stat-label">Sessions Done</div>
            </div>
            <div className="mn-hero-stat-sep" />
            <div className="mn-hero-stat">
              <div className="mn-hero-stat-val">4.9★</div>
              <div className="mn-hero-stat-label">Avg Rating</div>
            </div>
            <div className="mn-hero-stat-sep" />
            <div className="mn-hero-stat">
              <div className="mn-hero-stat-val">98%</div>
              <div className="mn-hero-stat-label">Satisfaction</div>
            </div>
          </div>
        </div>

        <div className="mn-body">

          {/* My requests */}
          {myRequests.length > 0 && (
            <section style={{ marginBottom: 48 }}>
              <div className="mn-section-head">
                <span className="mn-section-label">Your Requests</span>
                <div className="mn-section-line" />
                <span className="mn-section-count">{myRequests.length}</span>
              </div>
              <div className="mn-requests">
                {myRequests.map(req => (
                  <div key={req._id} className="mn-req-card">
                    <div className="mn-req-left">
                      <div className="mn-req-avatar">{req.mentorName?.substring(0, 2) || 'M'}</div>
                      <div>
                        <div className="mn-req-name">{req.mentorName}</div>
                        <div className="mn-req-topic"><Clock size={11} />{req.topic}</div>
                      </div>
                    </div>
                    <div className="mn-req-right">
                      {req.status === 'pending' && (
                        <div className="mn-pill pending"><Clock size={10} /> Awaiting Approval</div>
                      )}
                      {req.status === 'accepted' && req.paymentStatus !== 'paid' && (
                        <>
                          <div className="mn-price-tag">${req.price}</div>
                          <button className="mn-pay-btn" onClick={() => handlePayment(req)}>
                            <CreditCard size={14} /> Pay & Unlock Session
                          </button>
                        </>
                      )}
                      {req.paymentStatus === 'paid' && (
                        <div className="flex items-center gap-4">
                          <div className="mn-pill paid"><CheckCircle size={10} /> Session Unlocked</div>
                          <button onClick={() => navigate(`/mentorship-chat/${req._id}`)} className="mn-pay-btn" style={{ background: 'rgba(255,255,255,0.05)', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <MessageSquare size={14} /> Message Mentor
                          </button>
                          <button onClick={() => navigate(`/mentorship-room/${req._id}`)} className="mn-pay-btn" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                            <Video size={14} /> Join Call
                          </button>
                        </div>
                      )}
                      {req.status === 'declined' && (
                        <div className="mn-pill declined"><XCircle size={10} /> Declined</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Mentors grid */}
          <div className="mn-section-head" style={{ marginBottom: 24 }}>
            <span className="mn-section-label">Available Mentors</span>
            <div className="mn-section-line" />
            <span className="mn-section-count">{mentors.length}</span>
          </div>

          <div className="mn-grid">
            {mentors.map((mentor, idx) => {
              const id = mid(mentor);
              const isSending = !!sending[id];
              const topicVal = topics[id] || '';
              const avatarGrad = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
              const expertise = mentor.mentorDetails?.expertise || 'Mentorship';
              const experience = mentor.mentorDetails?.experience || '';

              return (
                <div key={id || idx} className="mn-card">
                  <div className="mn-card-glow" />

                  {/* Header */}
                  <div className="mn-card-header">
                    <div className="mn-avatar" style={{ background: avatarGrad }}>
                      {mentor.name?.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="mn-card-meta">
                      <div className="mn-name">{mentor.name}</div>
                      <div className="mn-role">{expertise}</div>
                      <Stars rating={4.8} />
                    </div>
                    <div className="mn-price-badge">$100<span style={{ fontWeight: 400, fontSize: '0.65rem', color: 'var(--mn-muted)' }}>/hr</span></div>
                  </div>

                  {/* Availability */}
                  <div className="mn-avail">
                    <div className="mn-avail-dot" />
                    Available · Mon–Fri
                  </div>

                  {/* Bio */}
                  <p className="mn-bio">
                    Experienced mentor specialising in {expertise}.
                    {experience ? ` ${experience} of hands-on industry experience.` : ''}
                  </p>

                  {/* Tags */}
                  <div className="mn-tags">
                    {expertise.split(',').slice(0, 3).map((t, i) => (
                      <span key={i} className="mn-tag">{t.trim()}</span>
                    ))}
                    <span className="mn-tag">Interviews</span>
                    <span className="mn-tag">Career</span>
                  </div>

                  {/* Booking form — all events stopped so card hover/click doesn't interfere */}
                  <div
                    className="mn-book-form"
                    onClick={e => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      className="mn-topic-input"
                      placeholder="What's your goal for this session?"
                      value={topicVal}
                      onChange={e =>
                        setTopics(prev => ({ ...prev, [id]: e.target.value }))
                      }
                    />
                    <div className="mn-price-selector pt-2 flex items-center justify-between mb-4 mt-2">
                       <span className="text-[10px] font-bold uppercase text-white/30 tracking-widest">Your Budget For This Session</span>
                       <div className="flex items-center gap-3">
                         <button 
                           type="button"
                           className="mn-price-adj"
                           onClick={() => setPrices(p => ({ ...p, [id]: Math.max(50, (p[id] || 100) - 10) }))}
                         >-</button>
                         <span className="mn-price-disp text-emerald-400 font-bold font-display">${prices[id] || 100}</span>
                         <button 
                           type="button"
                           className="mn-price-adj"
                           onClick={() => setPrices(p => ({ ...p, [id]: (p[id] || 100) + 10 }))}
                         >+</button>
                       </div>
                    </div>
                    <button
                      type="button"
                      className="mn-book-btn w-full"
                      disabled={isSending}
                      onClick={() => book(mentor)}
                    >
                      {isSending
                        ? <><Loader2 size={14} className="mn-btn-spin" /> Sending...</>
                        : <><Send size={14} /> Send Proposal</>
                      }
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="mn-cta">
            <div className="mn-cta-glow" />
            <div className="mn-cta-text">
              <h3 className="mn-cta-title">Can't find the right mentor?</h3>
              <p className="mn-cta-sub">
                Tell us your goals and our AI will match you with the perfect mentor from our vetted network of 2,400+ experts.
              </p>
            </div>
            <button className="mn-cta-btn">
              <Sparkles size={16} /> Get Matched by AI
            </button>
          </div>

        </div>
      </div>
    </>
  );
}