import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import axios from 'axios';
import {
  Video, VideoOff, Mic, MicOff, ShieldCheck,
  DoorOpen, Wifi, WifiOff, PartyPopper,
  Shield, Clock, ChevronRight, Maximize2, Minimize2,
  Activity, Lock, Unlock, CheckCircle, AlertCircle,
  Phone, PhoneOff, Send, MessageSquare
} from 'lucide-react';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
  ],
};

/* ─── Styles ─── */
const S = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@400;500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  :root {
    --iv-bg:       #04040e;
    --iv-surface:  #080818;
    --iv-panel:    rgba(8,8,28,0.85);
    --iv-border:   rgba(255,255,255,0.07);
    --iv-accent:   #6c5fff;
    --iv-emerald:  #00d9a3;
    --iv-danger:   #ff4d6d;
    --iv-amber:    #f59e0b;
    --iv-text:     #ede9ff;
    --iv-muted:    rgba(237,233,255,0.38);
    --iv-fd: 'Syne', sans-serif;
    --iv-fm: 'DM Mono', monospace;
    --iv-fb: 'DM Sans', sans-serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .iv-root {
    width: 100vw; height: 100vh;
    background: var(--iv-bg);
    font-family: var(--iv-fb);
    color: var(--iv-text);
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
  }

  /* ══ TOP BAR ══ */
  .iv-topbar {
    position: relative; z-index: 20;
    height: 58px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
    background: rgba(4,4,14,0.92);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--iv-border);
    flex-shrink: 0;
  }
  .iv-topbar-left { display: flex; align-items: center; gap: 14px; }
  .iv-logo { display: flex; align-items: center; gap: 9px; }
  .iv-logo-mark {
    width: 28px; height: 28px; border-radius: 8px;
    background: linear-gradient(135deg, var(--iv-accent), #a78bfa);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--iv-fd); font-size: 0.72rem; font-weight: 800; color: #fff;
  }
  .iv-logo-word {
    font-family: var(--iv-fd); font-size: 0.82rem; font-weight: 800;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--iv-text);
  }
  .iv-topbar-sep { width: 1px; height: 20px; background: var(--iv-border); }
  .iv-session-info { display: flex; flex-direction: column; }
  .iv-session-label { font-family: var(--iv-fd); font-size: 0.55rem; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: var(--iv-accent); line-height: 1; margin-bottom: 3px; }
  .iv-room-id { font-family: var(--iv-fm); font-size: 0.72rem; color: var(--iv-muted); letter-spacing: 0.08em; }

  .iv-topbar-center { display: flex; align-items: center; gap: 10px; }
  .iv-status-pill {
    display: flex; align-items: center; gap: 8px;
    padding: 6px 14px; border-radius: 20px;
    font-family: var(--iv-fd); font-size: 0.62rem; font-weight: 700;
    letter-spacing: 0.1em; text-transform: uppercase;
    border: 1px solid; transition: all 0.3s;
  }
  .iv-status-pill.connected { background: rgba(0,217,163,0.07); color: var(--iv-emerald); border-color: rgba(0,217,163,0.25); }
  .iv-status-pill.waiting { background: rgba(245,158,11,0.07); color: var(--iv-amber); border-color: rgba(245,158,11,0.2); }
  .iv-status-dot { width: 7px; height: 7px; border-radius: 50%; }
  .connected .iv-status-dot { background: var(--iv-emerald); box-shadow: 0 0 8px var(--iv-emerald); }
  .waiting .iv-status-dot  { background: var(--iv-amber);   box-shadow: 0 0 8px var(--iv-amber); }

  .iv-main-layout { flex: 1; display: flex; overflow: hidden; position: relative; }
  .iv-stage { flex: 1; position: relative; background: #020208; overflow: hidden; }

  .iv-peer-feed { width: 100%; height: 100%; object-fit: cover; display: block; transition: opacity 0.5s; opacity: 1; }
  .iv-peer-feed.hidden { opacity: 0; }

  .iv-waiting-screen {
    position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; background: radial-gradient(ellipse 80% 60% at 50% 50%, #0d0a2a 0%, #020208 100%); z-index: 5;
  }
  .iv-wait-title { font-family: var(--iv-fd); font-size: 1.1rem; font-weight: 800; color: var(--iv-text); letter-spacing: -0.01em; }

  .iv-self-pip {
    position: absolute; top: 20px; right: 20px; width: 220px; aspect-ratio: 16/9; border-radius: 14px; overflow: hidden;
    border: 2px solid rgba(108,95,255,0.35); box-shadow: 0 8px 32px rgba(0,0,0,0.6); z-index: 15; background: #08081a;
  }
  .iv-self-pip video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); display: block; }
  .iv-self-pip-label { position: absolute; bottom: 8px; left: 8px; background: rgba(0,0,0,0.65); padding: 3px 8px; border-radius: 5px; font-size: 0.55rem; font-weight: bold; }

  .iv-dock {
    position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
    display: flex; align-items: center; gap: 10px; padding: 12px 20px;
    background: rgba(6,6,20,0.88); backdrop-filter: blur(28px); border-radius: 22px;
    border: 1px solid rgba(255,255,255,0.09); box-shadow: 0 20px 60px rgba(0,0,0,0.8); z-index: 20;
  }
  .iv-ctrl { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; cursor: pointer; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.05); color: #fff; }
  .iv-ctrl.off { background: rgba(255,77,109,0.15); border-color: rgba(255,77,109,0.3); color: var(--iv-danger); }
  .iv-end-btn { height: 44px; padding: 0 20px; border-radius: 12px; border: 1px solid rgba(255,77,109,0.3); background: rgba(255,77,109,0.15); color: var(--iv-danger); font-weight: 800; font-size: 0.65rem; text-transform: uppercase; font-family: var(--iv-fd); cursor: pointer; }
  .iv-approve-btn { height: 44px; padding: 0 22px; border-radius: 12px; border: none; background: linear-gradient(135deg, var(--iv-emerald), #00b388); color: #021a12; font-weight: 800; font-size: 0.65rem; text-transform: uppercase; font-family: var(--iv-fd); cursor: pointer; display: flex; align-items: center; gap: 8px; }

  .iv-sidebar { width: 340px; background: #08081a; border-left: 1px solid var(--iv-border); display: flex; flex-direction: column; z-index: 10; }
  .iv-chat-header { padding: 18px 24px; display: flex; align-items: center; gap: 10px; font-weight: 700; font-family: var(--iv-fd); font-size: 0.9rem; border-bottom: 1px solid var(--iv-border); }
  .iv-chat-messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 12px; }
  .iv-msg-bubble { max-width: 85%; padding: 10px 14px; border-radius: 12px; font-size: 0.82rem; line-height: 1.4; color: var(--iv-text); position: relative; }
  .iv-msg-bubble.mine { align-self: flex-end; background: var(--iv-accent); color: #fff; border-bottom-right-radius: 2px; }
  .iv-msg-bubble.theirs { align-self: flex-start; background: rgba(255,255,255,0.05); border: 1px solid var(--iv-border); border-bottom-left-radius: 2px; }
  .iv-msg-info { font-size: 0.64rem; color: var(--iv-muted); margin-bottom: 2px; }
  .iv-msg-info.mine { text-align: right; }

  .iv-chat-input-area { padding: 20px; border-top: 1px solid var(--iv-border); }
  .iv-chat-form { display: flex; gap: 8px; background: rgba(255,255,255,0.03); border: 1px solid var(--iv-border); border-radius: 20px; padding: 4px; }
  .iv-chat-input { flex: 1; background: transparent; border: none; padding: 8px 12px; color: #fff; outline: none; font-size: 0.85rem; }
  .iv-chat-send { background: var(--iv-accent); color: #fff; border: none; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; }

  .iv-success { position: fixed; inset: 0; z-index: 100; background: rgba(4,4,14,0.98); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .iv-success h1 { font-family: var(--iv-fd); font-size: 2.5rem; margin-bottom: 12px; color: var(--iv-emerald); }

  .iv-log { position: absolute; bottom: 100px; left: 24px; z-index: 18; max-width: 240px; background: rgba(0,0,0,0.7); padding: 10px; border-radius: 8px; font-size: 0.65rem; font-family: var(--iv-fm); color: var(--iv-emerald); opacity: 0.8; }
`;

function ConfettiDot({ style }) { return <div className="iv-dot" style={{ position: 'absolute', width: 8, height: 8, ...style }} />; }

function useTimer(running) {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export default function InterviewRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [peerConnected, setPeerConnected] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatInp, setChatInp] = useState('');
  const [logs, setLogs] = useState([]);
  const [confetti, setConfetti] = useState([]);

  const myVideoRef = useRef(null);
  const peerVideoRef = useRef(null);
  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const streamRef = useRef(null);
  const scrollRef = useRef(null);
  const candidatesQ = useRef([]);
  const timer = useTimer(peerConnected);

  const addLog = useCallback((msg) => setLogs(p => [...p.slice(-4), msg]), []);

  useEffect(() => {
    socketRef.current = io(window.location.origin);
    
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        streamRef.current = stream;
        if (myVideoRef.current) myVideoRef.current.srcObject = stream;
        socketRef.current.emit('join-room', roomId, user?.id || user?._id || 'guest');
        addLog('Joined Session');

        socketRef.current.on('user-connected', () => { addLog('Peer joined'); startCall(); });
        socketRef.current.on('offer', async (d) => { await handleOffer(d.offer); });
        socketRef.current.on('answer', async (d) => { await handleAnswer(d.answer); });
        socketRef.current.on('ice-candidate', (d) => handleCandidate(d.candidate));
        socketRef.current.on('mentor-approved', () => { setIsApproved(true); spawnConfetti(); });
        socketRef.current.on('chat-message', (data) => { setMessages(p => [...p, data]); });
      })
      .catch(err => { console.error(err); alert('Access denied.'); });

    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      socketRef.current?.disconnect();
      pcRef.current?.close();
    };
  }, [roomId]);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [messages]);

  const initPC = () => {
    pcRef.current?.close();
    const pc = new RTCPeerConnection(ICE_SERVERS);
    pcRef.current = pc;
    streamRef.current.getTracks().forEach(t => pc.addTrack(t, streamRef.current));
    pc.onicecandidate = e => { if (e.candidate) socketRef.current.emit('ice-candidate', { candidate: e.candidate, roomId }); };
    pc.ontrack = e => { setPeerConnected(true); if (peerVideoRef.current) peerVideoRef.current.srcObject = e.streams[0]; };
    return pc;
  };

  const startCall = async () => {
    const pc = initPC();
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socketRef.current.emit('offer', { offer, roomId });
  };

  const handleOffer = async (offer) => {
    const pc = initPC();
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socketRef.current.emit('answer', { answer, roomId });
    flushCandidates();
  };

  const handleAnswer = async (answer) => {
    if (pcRef.current) { await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer)); flushCandidates(); }
  };

  const handleCandidate = (c) => {
    if (pcRef.current?.remoteDescription) pcRef.current.addIceCandidate(new RTCIceCandidate(c));
    else candidatesQ.current.push(c);
  };
  const flushCandidates = () => {
    while (candidatesQ.current.length) pcRef.current.addIceCandidate(new RTCIceCandidate(candidatesQ.current.shift()));
  };

  const toggle = (type) => {
    const track = type === 'vid' ? streamRef.current?.getVideoTracks()[0] : streamRef.current?.getAudioTracks()[0];
    if (track) { track.enabled = !track.enabled; type === 'vid' ? setIsVideoOn(track.enabled) : setIsAudioOn(track.enabled); }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInp.trim()) return;
    const msg = {
      id: Date.now(),
      sender: user?.name || 'User',
      senderId: user?.id || user?._id || 'guest',
      text: chatInp,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    socketRef.current.emit('chat-message', { roomId, ...msg });
    setMessages(p => [...p, msg]);
    setChatInp('');
  };

  const approve = async () => {
    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post('/api/admin/mentors/verifyByRoom', { roomId }, { headers: { Authorization: `Bearer ${token}` } });
      socketRef.current.emit('mentor-approved', { roomId });
      setIsApproved(true);
      spawnConfetti();
    } catch (err) { alert('Error: ' + err.message); }
  };

  const spawnConfetti = () => {
    const dots = Array.from({ length: 30 }, (_, i) => ({ id: i, left: `${Math.random() * 100}%`, background: ['#7c6bff', '#00d9a3', '#ff4d6d'][i % 3], animationDuration: `${2 + Math.random() * 2}s` }));
    setConfetti(dots); setTimeout(() => setConfetti([]), 4000);
  };

  const shortRoom = roomId ? roomId.slice(-6).toUpperCase() : '------';

  return (
    <div className="iv-root">
      <style>{S}</style>
      
      {isApproved && (
        <div className="iv-success">
          <PartyPopper size={64} className="text-emerald-400 mb-6" />
          <h1>Verification Successful!</h1>
          <p className="mb-10 text-white/40">You have been officially upgraded to Mentor status.</p>
          <button className="btn btn-primary px-10" onClick={() => navigate(user?.role === 'admin' ? '/admin' : '/mentor-dashboard')}>
            Continue to Dashboard
          </button>
        </div>
      )}

      <header className="iv-topbar">
        <div className="iv-topbar-left">
          <div className="iv-logo"><div className="iv-logo-mark">R</div><div className="iv-logo-word">ReSkill</div></div>
          <div className="iv-topbar-sep" />
          <div className="iv-session-info">
            <span className="iv-session-label">Verification Hub</span>
            <span className="iv-room-id">ROOM: {shortRoom}</span>
          </div>
        </div>
        <div className="iv-topbar-center">
          <div className={`iv-status-pill ${peerConnected ? 'connected' : 'waiting'}`}>
            <div className="iv-status-dot" />
            {peerConnected ? 'Live Connection' : 'Awaiting Peer'}
          </div>
          {peerConnected && <div className="iv-timer">{timer}</div>}
        </div>
        <div className="iv-topbar-right">
          <span className="iv-encrypt-badge"><Lock size={12}/> P2P Encrypted</span>
        </div>
      </header>

      <div className="iv-main-layout">
        <div className="iv-stage">
          <video ref={peerVideoRef} autoPlay playsInline className={`iv-peer-feed ${!peerConnected ? 'hidden' : ''}`} />
          {!peerConnected && (
            <div className="iv-waiting-screen">
              <Shield size={48} className="text-primary mb-4" />
              <div className="iv-wait-title">Entering Secure Room...</div>
              <div className="iv-wait-sub">Establishing peer-to-peer line...</div>
            </div>
          )}
          
          <div className="iv-self-pip">
            {isVideoOn ? <video ref={myVideoRef} autoPlay playsInline muted /> : <div className="flex h-full items-center justify-center bg-black"><VideoOff size={32} /></div>}
            <div className="iv-self-pip-label">{user?.name} (You)</div>
          </div>

          <div className="iv-log">
             {logs.map((l, i) => <div key={i}>› {l}</div>)}
          </div>

          <div className="iv-dock">
            <button className={`iv-ctrl ${!isAudioOn ? 'off' : ''}`} onClick={() => toggle('audio')}>{isAudioOn ? <Mic size={20}/> : <MicOff size={20}/>}</button>
            <button className={`iv-ctrl ${!isVideoOn ? 'off' : ''}`} onClick={() => toggle('vid')}>{isVideoOn ? <Video size={20}/> : <VideoOff size={20}/>}</button>
            <div className="iv-dock-sep" />
            {user?.role === 'admin' && peerConnected && (
              <button className="iv-approve-btn" onClick={approve}><ShieldCheck size={18}/> Approve</button>
            )}
            <button className="iv-end-btn" onClick={() => navigate('/')}>Leave Room</button>
          </div>
        </div>

        <aside className="iv-sidebar">
           <div className="iv-chat-header"><MessageSquare size={18} className="text-primary"/> Verification Chat</div>
           <div className="iv-chat-messages" ref={scrollRef}>
              {messages.map((m, i) => (
                <div key={i} className={`flex flex-col ${m.senderId === (user?.id || user?._id || 'guest') ? 'items-end' : ''}`}>
                  <div className={`iv-msg-info ${m.senderId === (user?.id || user?._id || 'guest') ? 'mine' : ''}`}>{m.sender} • {m.time}</div>
                  <div className={`iv-msg-bubble ${m.senderId === (user?.id || user?._id || 'guest') ? 'mine' : 'theirs'}`}>{m.text}</div>
                </div>
              ))}
           </div>
           <div className="iv-chat-input-area">
              <form className="iv-chat-form" onSubmit={sendMessage}>
                 <input className="iv-chat-input" placeholder="Type message..." value={chatInp} onChange={e => setChatInp(e.target.value)} />
                 <button className="iv-chat-send" disabled={!chatInp.trim()}><Send size={16}/></button>
              </form>
           </div>
        </aside>
      </div>
    </div>
  );
}