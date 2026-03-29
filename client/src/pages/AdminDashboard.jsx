import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert, Video, Calendar, UserCheck,
  Mail, Clock, Briefcase, ChevronRight, RefreshCw,
  CheckCircle2, AlertCircle, Loader2, Shield
} from 'lucide-react';

const S = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

  :root {
    --ad-bg:      #05050f;
    --ad-panel:   #0a0a1c;
    --ad-border:  rgba(255,255,255,0.07);
    --ad-accent:  #7c6bff;
    --ad-amber:   #f59e0b;
    --ad-emerald: #10b981;
    --ad-danger:  #ef4444;
    --ad-text:    #ede9ff;
    --ad-muted:   rgba(237,233,255,0.38);
    --ad-fd: 'Syne', sans-serif;
    --ad-fb: 'DM Sans', sans-serif;
  }

  .ad-root {
    min-height: 100vh;
    padding-top: 80px;
    background: var(--ad-bg);
    font-family: var(--ad-fb);
    color: var(--ad-text);
    position: relative;
    overflow-x: hidden;
  }
  .ad-root::before {
    content: '';
    position: fixed;
    top: -200px; left: -200px;
    width: 600px; height: 600px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(124,107,255,0.06) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }
  .ad-root::after {
    content: '';
    position: fixed;
    bottom: -200px; right: -150px;
    width: 500px; height: 500px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(16,185,129,0.05) 0%, transparent 70%);
    pointer-events: none; z-index: 0;
  }
  .ad-inner {
    position: relative; z-index: 1;
    max-width: 1100px; margin: 0 auto;
    padding: 40px 24px 80px;
  }

  /* Page header */
  .ad-page-header {
    display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 36px; gap: 16px; flex-wrap: wrap;
  }
  .ad-page-header-left { display: flex; align-items: center; gap: 18px; }
  .ad-header-icon {
    width: 52px; height: 52px; border-radius: 14px;
    background: linear-gradient(135deg, rgba(124,107,255,0.18), rgba(167,139,250,0.08));
    border: 1px solid rgba(124,107,255,0.28);
    display: flex; align-items: center; justify-content: center;
    color: var(--ad-accent);
    box-shadow: 0 0 28px rgba(124,107,255,0.18);
    flex-shrink: 0;
  }
  .ad-page-title {
    font-family: var(--ad-fd); font-size: 1.75rem; font-weight: 800;
    letter-spacing: -0.02em; line-height: 1; margin-bottom: 5px;
  }
  .ad-page-sub { font-size: 0.83rem; color: var(--ad-muted); font-weight: 300; }

  .ad-refresh-btn {
    display: flex; align-items: center; gap: 7px;
    font-family: var(--ad-fd); font-size: 0.66rem; font-weight: 700;
    letter-spacing: 0.1em; text-transform: uppercase; color: var(--ad-muted);
    background: rgba(255,255,255,0.04); border: 1px solid var(--ad-border);
    padding: 9px 16px; border-radius: 9px; cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
  }
  .ad-refresh-btn:hover { color: var(--ad-text); border-color: rgba(255,255,255,0.18); }
  .ad-refresh-btn.spinning svg { animation: adSpin 1s linear infinite; }
  @keyframes adSpin { to { transform: rotate(360deg); } }

  /* Stats */
  .ad-stats-row {
    display: grid; grid-template-columns: repeat(3, 1fr);
    gap: 14px; margin-bottom: 32px;
  }
  .ad-stat-card {
    padding: 18px 20px; border-radius: 14px;
    background: var(--ad-panel); border: 1px solid var(--ad-border);
    display: flex; align-items: center; gap: 14px;
  }
  .ad-stat-icon {
    width: 40px; height: 40px; border-radius: 10px;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .ad-stat-icon.purple { background: rgba(124,107,255,0.12); color: var(--ad-accent); border: 1px solid rgba(124,107,255,0.2); }
  .ad-stat-icon.amber  { background: rgba(245,158,11,0.1);   color: var(--ad-amber);   border: 1px solid rgba(245,158,11,0.2); }
  .ad-stat-icon.green  { background: rgba(16,185,129,0.1);   color: var(--ad-emerald); border: 1px solid rgba(16,185,129,0.2); }
  .ad-stat-val { font-family: var(--ad-fd); font-size: 1.6rem; font-weight: 800; line-height: 1; margin-bottom: 3px; }
  .ad-stat-label { font-size: 0.72rem; color: var(--ad-muted); }

  /* Error */
  .ad-error {
    display: flex; align-items: center; gap: 12px;
    padding: 14px 18px; background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.25);
    border-radius: 12px; margin-bottom: 24px; font-size: 0.85rem; color: #fca5a5;
  }

  /* Section head */
  .ad-section-head {
    display: flex; align-items: center; gap: 10px; margin-bottom: 20px;
  }
  .ad-section-label {
    font-family: var(--ad-fd); font-size: 0.6rem; font-weight: 700;
    letter-spacing: 0.2em; text-transform: uppercase; color: var(--ad-accent);
  }
  .ad-section-line { flex: 1; height: 1px; background: linear-gradient(90deg, rgba(124,107,255,0.2), transparent); }
  .ad-section-count {
    font-family: var(--ad-fd); font-size: 0.68rem; font-weight: 700; color: var(--ad-muted);
    background: rgba(255,255,255,0.05); border: 1px solid var(--ad-border);
    padding: 3px 10px; border-radius: 6px;
  }

  /* Loading */
  .ad-loading {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 16px; padding: 80px; color: var(--ad-muted); font-size: 0.875rem;
  }
  .ad-loading svg { animation: adSpin 1s linear infinite; color: var(--ad-accent); }

  /* Empty */
  .ad-empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 14px; padding: 72px 32px; border-radius: 18px;
    border: 1px dashed rgba(255,255,255,0.08); text-align: center; color: var(--ad-muted);
  }
  .ad-empty-icon {
    width: 60px; height: 60px; border-radius: 16px;
    background: rgba(255,255,255,0.03); border: 1px solid var(--ad-border);
    display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.15);
  }
  .ad-empty h3 { font-family: var(--ad-fd); font-size: 1.15rem; font-weight: 800; color: var(--ad-text); }
  .ad-empty p  { font-size: 0.85rem; max-width: 280px; line-height: 1.65; }

  /* Cards */
  .ad-cards-list { display: flex; flex-direction: column; gap: 16px; }

  .ad-card {
    position: relative; border-radius: 18px;
    background: var(--ad-panel); border: 1px solid var(--ad-border);
    transition: border-color 0.2s, box-shadow 0.2s;
    display: grid;
    grid-template-columns: 220px 1fr 1fr 240px;
    align-items: stretch;
  }
  .ad-card:hover {
    border-color: rgba(124,107,255,0.28);
    box-shadow: 0 8px 40px rgba(0,0,0,0.35);
  }
  .ad-card.scheduled { border-color: rgba(16,185,129,0.22); }
  .ad-card.scheduled:hover { border-color: rgba(16,185,129,0.4); }
  .ad-card::before {
    content: '';
    position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
    background: linear-gradient(180deg, var(--ad-accent), transparent);
    border-radius: 3px 0 0 3px;
  }
  .ad-card.scheduled::before { background: linear-gradient(180deg, var(--ad-emerald), transparent); }

  .ad-card-applicant {
    display: flex; align-items: flex-start; gap: 13px;
    padding: 22px 18px 22px 24px;
  }
  .ad-avatar {
    width: 44px; height: 44px; border-radius: 12px; flex-shrink: 0;
    background: linear-gradient(135deg, rgba(124,107,255,0.22), rgba(167,139,250,0.08));
    border: 1px solid rgba(124,107,255,0.25);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--ad-fd); font-size: 0.85rem; font-weight: 800;
    color: var(--ad-accent); text-transform: uppercase;
  }
  .ad-card.scheduled .ad-avatar {
    background: linear-gradient(135deg, rgba(16,185,129,0.18), rgba(16,185,129,0.04));
    border-color: rgba(16,185,129,0.25); color: var(--ad-emerald);
  }
  .ad-applicant-name {
    font-family: var(--ad-fd); font-size: 0.9rem; font-weight: 700;
    letter-spacing: -0.01em; margin-bottom: 4px;
  }
  .ad-applicant-email {
    font-size: 0.72rem; color: var(--ad-muted);
    display: flex; align-items: center; gap: 5px; margin-bottom: 8px;
  }
  .ad-status-pill {
    display: inline-flex; align-items: center; gap: 5px;
    font-family: var(--ad-fd); font-size: 0.55rem; font-weight: 700;
    letter-spacing: 0.12em; text-transform: uppercase;
    padding: 3px 8px; border-radius: 5px;
  }
  .ad-status-pill.pending { background: rgba(245,158,11,0.1); color: var(--ad-amber); border: 1px solid rgba(245,158,11,0.2); }
  .ad-status-pill.done    { background: rgba(16,185,129,0.1); color: var(--ad-emerald); border: 1px solid rgba(16,185,129,0.2); }

  .ad-card-field {
    padding: 22px 18px;
    border-left: 1px solid var(--ad-border);
  }
  .ad-field-label {
    display: flex; align-items: center; gap: 6px;
    font-family: var(--ad-fd); font-size: 0.56rem; font-weight: 700;
    letter-spacing: 0.16em; text-transform: uppercase; color: var(--ad-accent);
    margin-bottom: 8px; opacity: 0.8;
  }
  .ad-field-text { font-size: 0.84rem; color: rgba(237,233,255,0.7); line-height: 1.65; }

  /* Action column — no overflow:hidden so button is never clipped */
  .ad-card-action {
    padding: 18px 18px 18px 18px;
    border-left: 1px solid var(--ad-border);
    display: flex; flex-direction: column; gap: 9px;
  }
  .ad-action-label {
    display: flex; align-items: center; gap: 6px;
    font-family: var(--ad-fd); font-size: 0.56rem; font-weight: 700;
    letter-spacing: 0.16em; text-transform: uppercase; color: var(--ad-muted);
  }
  .ad-datetime-input {
    width: 100%; padding: 9px 12px;
    background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
    border-radius: 9px; color: var(--ad-text); font-family: var(--ad-fb); font-size: 0.78rem;
    outline: none; transition: border-color 0.2s, box-shadow 0.2s;
    cursor: pointer; box-sizing: border-box;
  }
  .ad-datetime-input:focus {
    border-color: var(--ad-accent); box-shadow: 0 0 0 3px rgba(124,107,255,0.12);
  }
  .ad-datetime-input::-webkit-calendar-picker-indicator { filter: invert(0.55); cursor: pointer; }

  /* Dispatch button — explicit everything so nothing can block clicks */
  .ad-dispatch-btn {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; padding: 11px 14px;
    border-radius: 10px; border: none; outline: none;
    cursor: pointer; user-select: none;
    font-family: var(--ad-fd); font-size: 0.7rem; font-weight: 800;
    letter-spacing: 0.1em; text-transform: uppercase;
    background: linear-gradient(135deg, #7c6bff, #a78bfa);
    color: #fff;
    box-shadow: 0 0 20px rgba(124,107,255,0.32);
    transition: box-shadow 0.2s, transform 0.15s, opacity 0.2s;
    position: relative; z-index: 10;
    -webkit-appearance: none; appearance: none;
  }
  .ad-dispatch-btn:not(:disabled):hover {
    box-shadow: 0 0 32px rgba(124,107,255,0.58);
    transform: translateY(-1px);
  }
  .ad-dispatch-btn:not(:disabled):active {
    transform: translateY(0); box-shadow: 0 0 16px rgba(124,107,255,0.4);
  }
  .ad-dispatch-btn:disabled {
    opacity: 0.32; cursor: not-allowed;
    box-shadow: none; transform: none;
  }
  .ad-btn-spin { animation: adSpin 0.9s linear infinite; }

  .ad-scheduled-badge {
    display: flex; align-items: center; justify-content: center; gap: 7px;
    padding: 8px; border-radius: 9px;
    background: rgba(16,185,129,0.07); border: 1px solid rgba(16,185,129,0.2);
    color: var(--ad-emerald); font-family: var(--ad-fd); font-size: 0.65rem;
    font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
    margin-bottom: 4px;
  }

  .ad-join-call-btn {
    display: flex; align-items: center; justify-content: center; gap: 8px;
    width: 100%; padding: 10px 14px;
    border-radius: 10px; border: 1px solid var(--ad-emerald);
    cursor: pointer;
    font-family: var(--ad-fd); font-size: 0.7rem; font-weight: 800;
    letter-spacing: 0.05em; text-transform: uppercase;
    background: rgba(16,185,129,0.1);
    color: var(--ad-emerald);
    transition: all 0.2s;
  }
  .ad-join-call-btn:hover {
    background: var(--ad-emerald);
    color: #fff;
    box-shadow: 0 0 20px rgba(16,185,129,0.3);
  }

  /* Access denied */
  .ad-denied {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    min-height: 100vh; gap: 16px; text-align: center;
    font-family: var(--ad-fb); background: var(--ad-bg); color: var(--ad-text); padding: 24px;
  }
  .ad-denied-icon {
    width: 72px; height: 72px; border-radius: 20px;
    background: rgba(239,68,68,0.08); border: 1px solid rgba(239,68,68,0.2);
    display: flex; align-items: center; justify-content: center; color: var(--ad-danger); margin-bottom: 8px;
  }
  .ad-denied h2 { font-family: var(--ad-fd); font-size: 1.5rem; font-weight: 800; }
  .ad-denied p  { font-size: 0.875rem; color: var(--ad-muted); max-width: 300px; }

  @media (max-width: 960px) {
    .ad-card { grid-template-columns: 1fr; }
    .ad-card-field, .ad-card-action { border-left: none; border-top: 1px solid var(--ad-border); }
    .ad-stats-row { grid-template-columns: 1fr; }
  }
`;

export default function AdminDashboard() {
  const [pendingMentors, setPendingMentors] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedDates, setSelectedDates] = useState({});
  const [dispatching, setDispatching] = useState({});
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { 
    fetchPending(); 
    fetchPayouts();
  }, []);

  const fetchPending = async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setErrorMsg('');
    try {
      const token = localStorage.getItem('reskill_token');
      if (!token) throw new Error('No auth token — please log in again.');
      const { data } = await axios.get('http://localhost:5000/api/admin/mentors/pending', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPendingMentors(data);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || err.message);
    } finally {
      isRefresh ? setRefreshing(false) : setLoading(false);
    }
  };

  const fetchPayouts = async () => {
    try {
      const token = localStorage.getItem('reskill_token');
      const { data } = await axios.get('http://localhost:5000/api/admin/payouts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPayouts(data);
    } catch (err) {
      console.error('Payout fetch error:', err);
    }
  };

  const settlePayout = async (mentorId) => {
    if (!window.confirm('Mark this mentor as paid? This will reset their pending balance to $0.')) return;
    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post('http://localhost:5000/api/admin/settle-payout', 
        { mentorId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert('Balance settled successfully!');
      fetchPayouts();
    } catch (err) {
      alert('Settlement failed');
    }
  };

  const scheduleInterview = async (mentor) => {
    const scheduledDate = selectedDates[mentor._id];
    if (!scheduledDate) return alert('Please pick a date/time first.');
    setDispatching(prev => ({ ...prev, [mentor._id]: true }));
    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post(
        `http://localhost:5000/api/admin/mentors/schedule/${mentor._id}`,
        { scheduledDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Interview scheduled! Email dispatched to ${mentor.email}.`);
      fetchPending();
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setDispatching(prev => ({ ...prev, [mentor._id]: false }));
    }
  };

  /* Access denied */
  if (user?.role !== 'admin') {
    return (
      <>
        <style>{S}</style>
        <div className="ad-denied">
          <div className="ad-denied-icon"><ShieldAlert size={32} /></div>
          <h2>Admin Access Only</h2>
          <p>You don't have permission to view this page.</p>
        </div>
      </>
    );
  }

  const scheduledCount = pendingMentors.filter(m => m.interview?.roomId).length;
  const totalOwed = payouts.reduce((acc, curr) => acc + (curr.mentorStats?.pendingPayout || 0), 0);

  return (
    <>
      <style>{S}</style>
      <div className="ad-root">
        <div className="ad-inner">

          {/* Header */}
          <div className="ad-page-header">
            <div className="ad-page-header-left">
              <div className="ad-header-icon"><Shield size={24} /></div>
              <div>
                <h1 className="ad-page-title">Admin Console</h1>
                <p className="ad-page-sub">Operational oversight & financial management</p>
              </div>
            </div>
            <button
              className={`ad-refresh-btn${refreshing ? ' spinning' : ''}`}
              onClick={() => { fetchPending(true); fetchPayouts(); }}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>

          {/* Stats */}
          <div className="ad-stats-row">
            <div className="ad-stat-card">
              <div className="ad-stat-icon purple"><UserCheck size={18} /></div>
              <div>
                <div className="ad-stat-val">{pendingMentors.length}</div>
                <div className="ad-stat-label">Total Applications</div>
              </div>
            </div>
            <div className="ad-stat-card">
              <div className="ad-stat-icon amber"><Clock size={18} /></div>
              <div>
                <div className="ad-stat-val">{pendingMentors.length - scheduledCount}</div>
                <div className="ad-stat-label">Awaiting Schedule</div>
              </div>
            </div>
            <div className="ad-stat-card">
              <div className="ad-stat-icon green"><AlertCircle size={18} /></div>
              <div>
                <div className="ad-stat-val">${totalOwed}</div>
                <div className="ad-stat-label">Pending Payouts</div>
              </div>
            </div>
          </div>

          {/* Error */}
          {errorMsg && (
            <div className="ad-error">
              <AlertCircle size={18} />
              <span><strong>Error:</strong> {errorMsg}</span>
            </div>
          )}

          {/* Payouts Section */}
          {payouts.length > 0 && (
            <section className="mb-12">
              <div className="ad-section-head">
                 <span className="ad-section-label">Financial Oversight: Pending Payouts</span>
                 <div className="ad-section-line" />
                 <span className="ad-section-count">{payouts.length}</span>
              </div>
              <div className="ad-cards-list">
                 {payouts.map(mentor => (
                    <div key={mentor._id} className="ad-card" style={{ gridTemplateColumns: '1fr 1fr 200px' }}>
                       <div className="ad-card-applicant">
                          <div className="ad-avatar" style={{ color: 'var(--ad-amber)', borderColor: 'var(--ad-amber)' }}>
                             {mentor.name.substring(0, 2)}
                          </div>
                          <div>
                             <div className="ad-applicant-name">{mentor.name}</div>
                             <div className="ad-applicant-email">{mentor.email}</div>
                          </div>
                       </div>
                       <div className="ad-card-field">
                          <div className="ad-field-label">Unsettled Balance</div>
                          <div className="ad-stat-val text-amber-500">${mentor.mentorStats?.pendingPayout}</div>
                       </div>
                       <div className="ad-card-action">
                          <button onClick={() => settlePayout(mentor._id)} className="ad-dispatch-btn" style={{ background: 'var(--ad-panel)', border: '1px solid var(--ad-amber)', color: 'var(--ad-amber)', boxShadow: 'none' }}>
                             Mark as Settled
                          </button>
                       </div>
                    </div>
                 ))}
              </div>
            </section>
          )}

          {/* Section label */}
          <div className="ad-section-head">
            <span className="ad-section-label">Pending Applications</span>
            <div className="ad-section-line" />
            <span className="ad-section-count">{pendingMentors.length}</span>
          </div>

          {/* Body */}
          {loading ? (
            <div className="ad-loading">
              <Loader2 size={32} />
              <span>Loading applications...</span>
            </div>
          ) : pendingMentors.length === 0 ? (
            <div className="ad-empty">
              <div className="ad-empty-icon"><CheckCircle2 size={28} /></div>
              <h3>All Clear</h3>
              <p>No pending mentor applications right now. Check back later.</p>
            </div>
          ) : (
            <div className="ad-cards-list">
              {pendingMentors.map(mentor => {
                const isScheduled = !!mentor.interview?.roomId;
                const isSending = !!dispatching[mentor._id];
                const dateVal = selectedDates[mentor._id] || '';

                return (
                  <div key={mentor._id} className={`ad-card${isScheduled ? ' scheduled' : ''}`}>

                    {/* Applicant */}
                    <div className="ad-card-applicant">
                      <div className="ad-avatar">{mentor.name.substring(0, 2)}</div>
                      <div>
                        <div className="ad-applicant-name">{mentor.name}</div>
                        <div className="ad-applicant-email">
                          <Mail size={11} />{mentor.email}
                        </div>
                        <span className={`ad-status-pill ${isScheduled ? 'done' : 'pending'}`}>
                          {isScheduled ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                          {isScheduled ? 'Scheduled' : 'Awaiting'}
                        </span>
                      </div>
                    </div>

                    {/* Expertise */}
                    <div className="ad-card-field">
                      <div className="ad-field-label"><Briefcase size={11} /> Expertise</div>
                      <div className="ad-field-text">{mentor.mentorDetails?.expertise || '—'}</div>
                    </div>

                    {/* Experience */}
                    <div className="ad-card-field">
                      <div className="ad-field-label"><ChevronRight size={11} /> Experience</div>
                      <div className="ad-field-text">{mentor.mentorDetails?.experience || '—'}</div>
                    </div>

                    {/* Action */}
                    <div className="ad-card-action">
                      <div className="ad-action-label"><Calendar size={11} /> Schedule Interview</div>

                      <input
                        type="datetime-local"
                        className="ad-datetime-input"
                        value={dateVal}
                        onChange={e => setSelectedDates(prev => ({ ...prev, [mentor._id]: e.target.value }))}
                      />

                      <button
                        type="button"
                        className="ad-dispatch-btn"
                        onClick={() => scheduleInterview(mentor)}
                        disabled={!dateVal || isSending}
                      >
                        {isSending
                          ? <><Loader2 size={13} className="ad-btn-spin" /> Sending...</>
                          : <><Video size={13} /> Dispatch Email</>
                        }
                      </button>

                      {isScheduled && (
                        <>
                          <div className="ad-scheduled-badge">
                            <CheckCircle2 size={13} /> Interview Confirmed
                          </div>
                          <button
                            type="button"
                            className="ad-join-call-btn"
                            onClick={() => navigate(`/interview/${mentor.interview.roomId}`)}
                          >
                            <Video size={13} /> Join Interview Call
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </>
  );
}