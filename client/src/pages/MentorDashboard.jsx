import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Users, DollarSign, Clock, CheckCircle, 
  XCircle, MessageSquare, Briefcase, TrendingUp,
  ShieldCheck, Loader2, UserPlus, Video
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const S = `
  .md-root { min-height: 100vh; padding-top: 100px; background: #050510; color: #ede9ff; font-family: 'Inter', sans-serif; }
  .md-inner { max-width: 1200px; margin: 0 auto; padding: 40px 24px; }
  
  .md-stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; margin-bottom: 48px; }
  .md-stat-card { background: rgba(10,10,31,0.6); border: 1px solid rgba(255,255,255,0.06); border-radius: 24px; padding: 32px; backdrop-filter: blur(20px); transition: all 0.3s ease; position: relative; overflow: hidden; }
  .md-stat-card:hover { border-color: rgba(124,107,255,0.3); transform: translateY(-5px); box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
  .md-stat-card::before { content: ''; position: absolute; top: 0; left: 0; width: 4px; height: 100%; background: #7c6bff; opacity: 0.6; }
  .md-stat-card.earnings::before { background: #10b981; }

  .md-stat-value { font-size: 2.5rem; font-weight: 800; font-family: 'Syne', sans-serif; margin-bottom: 4px; letter-spacing: -1px; }
  .md-stat-label { color: rgba(237,233,255,0.4); font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; display: flex; align-items: center; gap: 8px; }
  
  .md-section-title { font-size: 1.5rem; font-weight: 800; font-family: 'Syne', sans-serif; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
  .md-requests-list { display: grid; gap: 16px; }
  
  .md-request-card { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 24px; display: flex; align-items: center; justify-content: space-between; transition: 0.2s; }
  .md-request-card:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.1); }
  
  .md-student-info { display: flex; align-items: center; gap: 16px; }
  .md-student-avatar { width: 48px; height: 48px; border-radius: 12px; background: linear-gradient(135deg, #7c6bff, #a78bfa); display: flex; align-items: center; justify-content: center; font-weight: 800; color: #fff; }
  .md-student-name { font-weight: 700; font-size: 1rem; margin-bottom: 2px; }
  .md-student-topic { font-size: 0.8rem; color: rgba(237,233,255,0.5); display: flex; align-items: center; gap: 6px; }
  
  .md-actions { display: flex; gap: 12px; }
  .md-btn { height: 40px; padding: 0 16px; border-radius: 10px; font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; gap: 8px; border: 1px solid transparent; cursor: pointer; transition: 0.2s; }
  .md-btn-accept { background: #10b981; color: #fff; }
  .md-btn-accept:hover { background: #059669; transform: scale(1.05); }
  .md-btn-decline { background: rgba(239,68,68,0.1); color: #ef4444; border-color: rgba(239,68,68,0.2); }
  .md-btn-decline:hover { background: #ef4444; color: #fff; }

  .md-empty { text-align: center; padding: 80px 40px; background: rgba(255,255,255,0.01); border: 2px dashed rgba(255,255,255,0.05); border-radius: 32px; color: rgba(237,233,255,0.3); }
`;

export default function MentorDashboard() {
  const [data, setData] = useState({ stats: { studentsHelped: 0, totalEarnings: 0, pendingPayout: 0 }, requests: [] });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [priceInputs, setPriceInputs] = useState({}); // Tracking price for each request
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('reskill_token');
      const dashRes = await axios.get('/api/mentor/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const txRes = await axios.get('/api/mentor/transactions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setData(dashRes.data);
      setTransactions(txRes.data);
    } catch (err) {
      console.error('Dash Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (requestId, action) => {
    const price = priceInputs[requestId];
    if (action === 'accepted' && (!price || price <= 0)) {
      return alert('Please enter a valid price to accept the request.');
    }

    setProcessing(requestId);
    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post('/api/mentor/request-action', 
        { requestId, action, price },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // Refresh
      fetchDashboard();
    } catch (err) {
      alert('Action failed');
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return (
    <div className="md-root flex items-center justify-center">
      <Loader2 size={48} className="animate-spin text-primary opacity-20" />
    </div>
  );

  const pendingRequests = data.requests.filter(r => r.status === 'pending');

  return (
    <div className="md-root">
      <style>{S}</style>
      <div className="md-inner">
        
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center gap-3 text-primary text-xs font-bold uppercase tracking-widest mb-4">
            <ShieldCheck size={14}/> Verified Mentor Console
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold font-display mb-2">Welcome Back, {user?.name.split(' ')[0]}</h1>
          <p className="text-secondary max-w-xl">Your impact at a glance. Manage your student sessions and track your professional earnings.</p>
        </header>

        {/* Stats Grid */}
        <div className="md-stats-grid">
          <div className="md-stat-card">
            <div className="md-stat-label"><Users size={14}/> Students Helped</div>
            <div className="md-stat-value text-primary">{data.stats.studentsHelped}</div>
            <div className="flex items-center gap-2 text-[10px] text-primary/60 font-medium">
               <TrendingUp size={10}/> Lifetime impact score
            </div>
          </div>
          
          <div className="md-stat-card earnings">
            <div className="md-stat-label"><DollarSign size={14}/> Total Earnings</div>
            <div className="md-stat-value text-emerald-400">${data.stats.totalEarnings}</div>
            <div className="flex items-center gap-2 text-[10px] text-emerald-400/60 font-medium">
               <CheckCircle size={10}/> Paid out monthly
            </div>
          </div>

          <div className="md-stat-card">
            <div className="md-stat-label"><Clock size={14}/> Available for Payout</div>
            <div className="md-stat-value text-amber-500">${data.stats.pendingPayout || 0}</div>
            <div className="flex items-center gap-2 text-[10px] text-amber-500/60 font-medium">
               {data.stats.pendingPayout > 0 ? (
                 <div className="flex items-center gap-1"><Info size={10}/> Pending admin settlement</div>
               ) : (
                 <div className="flex items-center gap-1 text-emerald-400"><CheckCircle size={10}/> Balance settled</div>
               )}
            </div>
          </div>
        </div>

        {/* Active Sessions Section */}
        {data.requests.filter(r => r.status === 'accepted' && r.paymentStatus === 'paid').length > 0 && (
          <section className="mb-12">
            <h2 className="md-section-title">
              <Video size={24} className="text-emerald-400"/>
              Active Paid Sessions
            </h2>
            <div className="md-requests-list">
              {data.requests.filter(r => r.status === 'accepted' && r.paymentStatus === 'paid').map(req => (
                <div key={req._id} className="md-request-card items-center" style={{ borderLeft: '3px solid #10b981' }}>
                  <div className="md-student-info">
                    <div className="md-student-avatar" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>{req.studentName.substring(0,2)}</div>
                    <div>
                      <div className="md-student-name">{req.studentName}</div>
                      <div className="md-student-topic text-emerald-400 opacity-80">
                        <CheckCircle size={12}/> Secure payment settled
                      </div>
                    </div>
                  </div>
                  <div className="md-actions flex gap-3">
                    <button 
                      onClick={() => navigate(`/mentorship-chat/${req._id}`)}
                      className="md-btn border border-white/10"
                      style={{ background: 'rgba(255,255,255,0.03)', color: '#fff' }}
                    >
                      <MessageSquare size={14}/> Message Student
                    </button>
                    <button 
                      onClick={() => navigate(`/mentorship-room/${req._id}`)}
                      className="md-btn px-6"
                      style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}
                    >
                      <Video size={14}/> Enter Room
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Requests Section */}
        <section>
          <h2 className="md-section-title">
            <MessageSquare size={24} className="text-primary"/>
            Student Connection Requests
          </h2>

          <div className="md-requests-list">
            {pendingRequests.length === 0 ? (
              <div className="md-empty">
                <Briefcase size={48} className="mx-auto mb-4 opacity-10" />
                <h3 className="font-display font-bold text-xl mb-2">Inbox Zero</h3>
                <p className="text-sm">You've cleared all pending requests. Great work!</p>
              </div>
            ) : (
              pendingRequests.map(req => (
                <div key={req._id} className="md-request-card items-start">
                  <div className="md-student-info">
                    <div className="md-student-avatar">{req.studentName.substring(0,2)}</div>
                    <div>
                      <div className="md-student-name">{req.studentName}</div>
                      <div className="md-student-topic">
                        <Info size={12}/> {req.topic}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="flex items-center gap-2">
                       <span className="text-xs font-bold text-secondary uppercase">Set Price:</span>
                       <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-sm">$</span>
                          <input 
                            type="number" 
                            className="input input-sm w-32 pl-7 text-sm font-bold" 
                            placeholder="0.00"
                            value={priceInputs[req._id] || ''}
                            onChange={(e) => setPriceInputs({ ...priceInputs, [req._id]: e.target.value })}
                          />
                       </div>
                    </div>
                    <div className="md-actions">
                      <button 
                        disabled={processing === req._id}
                        onClick={() => handleAction(req._id, 'accepted')}
                        className="md-btn md-btn-accept"
                      >
                        {processing === req._id ? <Loader2 size={14} className="animate-spin"/> : <CheckCircle size={14}/>}
                        Accept
                      </button>
                      <button 
                        disabled={processing === req._id}
                        onClick={() => handleAction(req._id, 'declined')}
                        className="md-btn md-btn-decline"
                      >
                        <XCircle size={14}/>
                        Decline
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Financial Ledger Section */}
        <section className="mt-16">
          <h2 className="md-section-title">
            <DollarSign size={24} className="text-primary"/>
            Financial Ledger & Payout Log
          </h2>
          <div className="bg-white/5 border border-white/10 rounded-3xl p-6 md:p-8 mt-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-8 border-b border-white/10">
              <div>
                <h3 className="text-xl font-bold font-display">Wallet History</h3>
                <p className="text-sm text-secondary">A complete log of incoming payments and bulk platform payouts.</p>
              </div>
              <div className="flex items-center gap-4 bg-black/40 p-4 rounded-xl border border-white/5">
                 <div className="text-center">
                    <div className="text-xs text-secondary uppercase font-bold mb-1">Total Earned</div>
                    <div className="text-lg text-emerald-400 font-bold">+${data.stats.totalEarnings}</div>
                 </div>
                 <div className="text-white/20">—</div>
                 <div className="text-center">
                    <div className="text-xs text-secondary uppercase font-bold mb-1">Settled</div>
                    <div className="text-lg text-rose-400 font-bold">-${data.stats.totalEarnings - (data.stats.pendingPayout || 0)}</div>
                 </div>
                 <div className="text-white/20">=</div>
                 <div className="text-center">
                    <div className="text-xs text-secondary uppercase font-bold mb-1">Available</div>
                    <div className="text-lg text-primary font-bold">${data.stats.pendingPayout || 0}</div>
                 </div>
              </div>
            </div>

            <div className="space-y-4">
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-secondary text-sm">No transaction history yet.</div>
              ) : (
                transactions.map(tx => (
                  <div key={tx._id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5">
                     <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tx.type === 'payout' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                           {tx.type === 'payout' ? <Briefcase size={16}/> : <DollarSign size={16}/>}
                        </div>
                        <div>
                           <div className="font-bold">
                              {tx.type === 'payout' ? 'Bulk Payout Settled (Admin)' : `Payment from ${tx.studentId?.name || 'Student'}`}
                           </div>
                           <div className="text-xs text-secondary flex items-center gap-2">
                             {new Date(tx.createdAt).toLocaleDateString()} at {new Date(tx.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                             <span className="opacity-50">•</span>
                             <span className="uppercase">{tx.type}</span>
                           </div>
                        </div>
                     </div>
                     <div className={`text-lg font-bold font-display ${tx.type === 'payout' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                        {tx.type === 'payout' ? '-' : '+'}${tx.amount}
                     </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

const Info = ({ size, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>
  </svg>
);
