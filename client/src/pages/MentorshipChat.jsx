import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Send, MessageSquare, Briefcase, User, Loader2, ArrowLeft, Video } from 'lucide-react';

const S = `
  .mc-root { display: flex; flex-direction: column; height: 100vh; background: #050510; color: #ede9ff; font-family: 'Inter', sans-serif; }
  .mc-header { height: 80px; background: rgba(10,10,25,0.8); backdrop-filter: blur(20px); border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; padding: 0 24px; justify-content: space-between; position: fixed; top: 0; left: 0; right: 0; z-index: 100; }
  .mc-back { display: flex; align-items: center; gap: 8px; color: rgba(255,255,255,0.6); font-weight: bold; cursor: pointer; transition: 0.2s; font-size: 0.9rem; }
  .mc-back:hover { color: #fff; transform: translateX(-4px); }
  
  .mc-main { flex: 1; display: flex; flex-direction: column; padding-top: 80px; max-width: 900px; margin: 0 auto; width: 100%; position: relative; overflow: hidden; }
  .mc-messages { flex: 1; overflow-y: auto; padding: 24px; display: flex; flex-direction: column; gap: 16px; scroll-behavior: smooth; }
  
  .mc-msg { max-width: 70%; padding: 14px 18px; border-radius: 20px; font-size: 0.9rem; line-height: 1.5; position: relative; animation: mcPop 0.3s ease-out; }
  @keyframes mcPop { from { opacity: 0; transform: scale(0.95) translateY(10px); } to { opacity: 1; transform: scale(1) translateY(0); } }
  
  .mc-msg.mine { align-self: flex-end; background: linear-gradient(135deg, #7c6bff, #6366f1); color: #fff; border-bottom-right-radius: 4px; box-shadow: 0 4px 15px rgba(124,107,255,0.2); }
  .mc-msg.theirs { align-self: flex-start; background: rgba(255,255,255,0.05); color: #ede9ff; border-bottom-left-radius: 4px; border: 1px solid rgba(255,255,255,0.05); }
  
  .mc-msg-info { font-size: 0.7rem; color: rgba(255,255,255,0.3); margin-bottom: 4px; font-weight: bold; text-transform: uppercase; }
  .mc-msg-info.mine { text-align: right; }
  
  .mc-input-area { padding: 24px; background: rgba(10,10,25,0.6); border-top: 1px solid rgba(255,255,255,0.05); }
  .mc-input-wrapper { display: flex; gap: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); padding: 8px; border-radius: 30px; }
  .mc-input { flex: 1; background: transparent; border: none; padding: 10px 18px; color: #fff; outline: none; font-size: 0.95rem; }
  .mc-send { background: #7c6bff; color: #fff; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer; transition: 0.2s; }
  .mc-send:hover { background: #6366f1; transform: scale(1.05); }
  .mc-send:disabled { opacity: 0.5; }
`;

export default function MentorshipChat() {
  const { requestId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);
  
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    fetchHistory();
    
    socketRef.current = io(window.location.origin);
    socketRef.current.emit('join-room', requestId, user?._id || user?.id);

    socketRef.current.on('chat-message', (data) => {
      setMessages(prev => [...prev, data]);
    });

    return () => socketRef.current?.disconnect();
  }, [requestId]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('reskill_token');
      // For simplicity, we just fetch a flat dashboard but this would ideally be dedicated
      const [msgRes, dashRes] = await Promise.all([
        axios.get(`/api/mentorship/chat/${requestId}`, { headers: { Authorization: `Bearer ${token}` } }),
        user?.role === 'mentor' 
          ? axios.get('/api/mentor/dashboard', { headers: { Authorization: `Bearer ${token}` } })
          : axios.get('/api/mentors/my-requests', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      setMessages(msgRes.data);
      const reqList = user?.role === 'mentor' ? dashRes.data.requests : dashRes.data;
      setSession(reqList.find(r => r._id === requestId));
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
      requestId,
      studentId: session?.studentId,
      mentorId: session?.mentorId,
      text: input,
      senderId: user._id || user.id,
      sender: user.name,
      createdAt: new Date().toISOString(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post('/api/mentorship/chat', msgData, { headers: { Authorization: `Bearer ${token}` } });
      
      socketRef.current.emit('chat-message', { roomId: requestId, ...msgData });
      setMessages(prev => [...prev, msgData]);
      setInput('');
    } catch (err) {
      alert('Failed to send message');
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-[#050510]"><Loader2 className="animate-spin text-primary" size={40} /></div>;

  return (
    <div className="mc-root">
      <style>{S}</style>
      
      <header className="mc-header">
        <div className="mc-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} />
          <span>Back</span>
        </div>
        <div className="text-center">
          <div className="text-xs font-bold text-primary uppercase tracking-wider mb-1">Direct Mentorship Messaging</div>
          <div className="font-bold text-lg">Chatting with {user?.role === 'mentor' ? session?.studentName : session?.mentorName}</div>
        </div>
        <button 
          onClick={() => navigate(`/mentorship-room/${requestId}`)} 
          className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl hover:bg-emerald-500/20 transition-all font-bold text-sm"
        >
          <Video size={16}/> Start Call
        </button>
      </header>

      <main className="mc-main">
        <div className="mc-messages" ref={scrollRef}>
          {messages.length === 0 && (
            <div className="m-auto text-center opacity-30">
              <MessageSquare size={48} className="mx-auto mb-4" />
              <p>No chat history yet. Send a message to get started!</p>
            </div>
          )}
          {messages.map((msg, i) => {
            const isMine = msg.senderId === (user?._id || user?.id);
            return (
              <div key={i} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <div className={`mc-msg-info ${isMine ? 'mine' : ''}`}>{msg.sender || 'Peer'} • {msg.time || new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                <div className={`mc-msg ${isMine ? 'mine' : 'theirs'}`}>{msg.text}</div>
              </div>
            );
          })}
        </div>

        <div className="mc-input-area">
          <form onSubmit={sendMessage} className="mc-input-wrapper">
            <input className="mc-input" placeholder="Message..." value={input} onChange={e => setInput(e.target.value)} />
            <button type="submit" className="mc-send" disabled={!input.trim()}><Send size={18} /></button>
          </form>
        </div>
      </main>
    </div>
  );
}
