import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Send, MessageSquare, Briefcase, User, Loader2, ArrowLeft } from 'lucide-react';

const S = `
  .jc-root { display: flex; flex-direction: column; height: 100vh; background: #050510; color: #ede9ff; font-family: 'Inter', sans-serif; pt: 80px; }
  .jc-header { height: 80px; background: rgba(10,10,25,0.8); backdrop-filter: blur(20px); border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; padding: 0 24px; justify-content: space-between; z-index: 100; position: fixed; top: 0; left: 0; right: 0; }
  .jc-back { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.6); font-weight: bold; cursor: pointer; transition: 0.2s; font-size: 0.9rem; }
  .jc-back:hover { color: #fff; transform: translateX(-4px); }
  
  .jc-main { flex: 1; display: flex; flex-direction: column; padding-top: 80px; max-width: 900px; margin: 0 auto; width: 100%; position: relative; overflow: hidden; }
  .jc-messages { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 16px; scroll-behavior: smooth; }
  
  .jc-msg { max-width: 70%; padding: 14px 18px; border-radius: 20px; font-size: 0.9rem; line-height: 1.5; position: relative; animation: jcPop 0.3s ease-out; }
  @keyframes jcPop { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  
  .jc-msg.mine { align-self: flex-end; background: linear-gradient(135deg, #7c6bff, #6366f1); color: #fff; border-bottom-right-radius: 4px; box-shadow: 0 4px 15px rgba(124,107,255,0.2); }
  .jc-msg.theirs { align-self: flex-start; background: rgba(255,255,255,0.05); color: #ede9ff; border-bottom-left-radius: 4px; border: 1px solid rgba(255,255,255,0.05); }
  
  .jc-msg-info { font-size: 0.7rem; color: rgba(255,255,255,0.3); margin-bottom: 4px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; }
  .jc-msg-info.mine { text-align: right; }
  
  .jc-input-area { padding: 24px; background: rgba(10,10,25,0.6); border-top: 1px solid rgba(255,255,255,0.05); }
  .jc-input-wrapper { display: flex; gap: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); padding: 8px; border-radius: 30px; transition: 0.2s; }
  .jc-input-wrapper:focus-within { border-color: #7c6bff; background: rgba(255,255,255,0.06); }
  
  .jc-input { flex: 1; background: transparent; border: none; padding: 10px 18px; color: #fff; outline: none; font-size: 0.95rem; }
  .jc-send { background: #7c6bff; color: #fff; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; transition: 0.2s; }
  .jc-send:hover { transform: scale(1.1) rotate(-10deg); background: #6366f1; }
  .jc-send:disabled { opacity: 0.5; transform: none; }
`;

export default function JobChat() {
  const { jobId, studentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [job, setJob] = useState(null);
  
  const socketRef = useRef(null);
  const scrollRef = useRef(null);
  const chatRoomId = `${jobId}_${studentId}`;

  useEffect(() => {
    fetchHistory();
    
    socketRef.current = io(window.location.origin);
    socketRef.current.emit('join-job-chat', chatRoomId);

    socketRef.current.on('job-chat-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    return () => socketRef.current?.disconnect();
  }, [jobId, studentId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('reskill_token');
      const [msgRes, jobRes] = await Promise.all([
        axios.get(`/api/jobs/chat/${jobId}/${studentId}`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/jobs')
      ]);
      setMessages(msgRes.data);
      setJob(jobRes.data.find(j => j._id === jobId));
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const msgData = {
      jobId,
      studentId,
      text: input,
      recruiterId: job?.recruiterId,
      senderId: user._id || user.id,
      createdAt: new Date().toISOString()
    };

    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post('/api/jobs/chat', msgData, { headers: { Authorization: `Bearer ${token}` } });
      
      socketRef.current.emit('job-chat-message', { room: chatRoomId, ...msgData });
      setMessages(prev => [...prev, msgData]);
      setInput('');
    } catch (err) {
      alert('Failed to send message');
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-[#050510]"><Loader2 className="animate-spin text-primary" size={40} /></div>;

  return (
    <div className="jc-root">
      <style>{S}</style>
      
      <header className="jc-header">
        <div className="jc-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          <span>Back</span>
        </div>
        <div className="text-center">
          <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Application Chat</div>
          <div className="font-bold text-lg">{job?.title} @ {job?.company}</div>
        </div>
        <div className="flex items-center gap-3">
           <div className="hidden md:block text-right">
              <div className="text-xs text-white/40 uppercase font-bold">Candidate</div>
              <div className="text-sm font-bold text-emerald-400">
                {user?.role === 'recruiter' ? 'Reviewing Application' : 'Your Application'}
              </div>
           </div>
           <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-primary/20">
              <MessageSquare size={18} className="text-primary"/>
           </div>
        </div>
      </header>

      <main className="jc-main">
        <div className="jc-messages" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="m-auto text-center opacity-30">
              <MessageSquare size={48} className="mx-auto mb-4" />
              <p>No messages yet. Send a message to start the conversation.</p>
            </div>
          )}
          {messages.map((msg, i) => {
            const isMine = msg.senderId === (user?._id || user?.id);
            return (
              <div key={i} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <div className={`jc-msg-info ${isMine ? 'mine' : ''}`}>
                   {isMine ? 'You' : (user?.role === 'recruiter' ? 'Candidate' : 'Recruiter')} • {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className={`jc-msg ${isMine ? 'mine' : 'theirs'}`}>
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        <div className="jc-input-area">
          <form onSubmit={sendMessage} className="jc-input-wrapper">
            <input 
              className="jc-input" 
              placeholder="Type your message..." 
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button type="submit" className="jc-send" disabled={!input.trim()}>
              <Send size={18} />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
