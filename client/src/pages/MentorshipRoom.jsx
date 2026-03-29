import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { io } from 'socket.io-client';
import {
  Video, VideoOff, Mic, MicOff, PhoneOff, Lock, MessageSquare, Send, User, Loader2
} from 'lucide-react';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

const S = `
  .mr-root { display: flex; height: 100vh; overflow: hidden; background: #04040e; color: #ede9ff; font-family: 'Inter', sans-serif; }
  .mr-main { flex: 1; display: flex; flex-direction: column; position: relative; }
  .mr-topbar { height: 64px; display: flex; justify-content: space-between; align-items: center; padding: 0 24px; background: rgba(4,4,14,0.95); border-bottom: 1px solid rgba(255,255,255,0.05); z-index: 10; }
  .mr-stage { flex: 1; position: relative; background: #020208; overflow: hidden; }
  
  .mr-peer-video { width: 100%; height: 100%; object-fit: cover; transition: opacity 0.5s; opacity: 1; }
  .mr-peer-video.hidden { opacity: 0; }
  
  .mr-self-pip { position: absolute; top: 20px; right: 20px; width: 240px; aspect-ratio: 16/9; border-radius: 12px; overflow: hidden; border: 2px solid rgba(124,107,255,0.3); background: #000; z-index: 10; box-shadow: 0 8px 30px rgba(0,0,0,0.5); }
  .mr-self-pip video { width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
  .mr-pip-name { position: absolute; bottom: 8px; left: 8px; background: rgba(0,0,0,0.6); padding: 4px 8px; border-radius: 4px; font-size: 0.65rem; font-weight: bold; }
  
  .mr-sidebar { width: 360px; background: #08081a; border-left: 1px solid rgba(255,255,255,0.05); display: flex; flex-direction: column; z-index: 5; }
  .mr-chat-header { padding: 20px; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: center; gap: 10px; font-weight: bold; font-family: 'Syne', sans-serif; font-size: 1.1rem; }
  .mr-chat-messages { flex: 1; overflow-y: auto; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
  
  .mr-chat-msg { max-width: 85%; padding: 12px 16px; border-radius: 14px; font-size: 0.85rem; line-height: 1.5; position: relative; }
  .mr-chat-msg.mine { align-self: flex-end; background: linear-gradient(135deg, #7c6bff, #6366f1); color: #fff; border-bottom-right-radius: 4px; }
  .mr-chat-msg.theirs { align-self: flex-start; background: rgba(255,255,255,0.06); color: #ede9ff; border-bottom-left-radius: 4px; border: 1px solid rgba(255,255,255,0.05); }
  
  .mr-chat-info { font-size: 0.65rem; color: rgba(255,255,255,0.4); margin-bottom: 4px; margin-left: 4px; }
  .mr-chat-info.mine { text-align: right; margin-right: 4px; }

  .mr-chat-input-area { padding: 20px; border-top: 1px solid rgba(255,255,255,0.05); background: #060614; }
  .mr-chat-input-form { display: flex; gap: 10px; }
  .mr-chat-input { flex: 1; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 24px; padding: 12px 16px; color: #fff; font-size: 0.85rem; outline: none; transition: 0.2s; }
  .mr-chat-input:focus { border-color: #7c6bff; background: rgba(255,255,255,0.07); }
  .mr-chat-send { background: #7c6bff; color: #fff; border: none; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: 0.2s; flex-shrink: 0; }
  .mr-chat-send:hover { background: #6366f1; transform: scale(1.05); }
  .mr-chat-send:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

  .mr-dock { position: absolute; bottom: 30px; left: 50%; transform: translateX(-50%); display: flex; gap: 12px; padding: 12px 24px; background: rgba(10,10,20,0.85); backdrop-filter: blur(16px); border-radius: 20px; border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 10px 40px rgba(0,0,0,0.5); z-index: 20; }
  .mr-btn { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.05); color: #fff; cursor: pointer; transition: 0.2s; }
  .mr-btn:hover { background: rgba(255,255,255,0.1); }
  .mr-btn.off { background: rgba(239,68,68,0.15); color: #ff6b6b; border-color: rgba(239,68,68,0.3); }
  .mr-btn-end { background: rgba(239,68,68,0.15); color: #ff6b6b; width: auto; padding: 0 20px; font-weight: bold; border: 1px solid rgba(239,68,68,0.3); gap: 8px; font-size: 0.8rem; text-transform: uppercase; font-family: 'Syne', sans-serif; letter-spacing: 1px;}
  .mr-btn-end:hover { background: #ef4444; color: #fff; box-shadow: 0 0 20px rgba(239,68,68,0.4); }

  /* Waiting state */
  .mr-waiting { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(circle at center, #0a0a1a, #020208); z-index: 5; }
  .mr-waiting-icon { color: #7c6bff; margin-bottom: 24px; animation: mrPulse 2s ease-in-out infinite; }
  .mr-waiting h2 { font-family: 'Syne', sans-serif; font-size: 1.5rem; margin-bottom: 8px; }
  .mr-waiting p { color: rgba(255,255,255,0.4); font-size: 0.9rem; }
  @keyframes mrPulse { 0%,100% { opacity: 1; transform: scale(1); box-shadow: 0 0 0 0 rgba(124,107,255,0.4); } 50% { opacity: 0.5; transform: scale(0.9); box-shadow: 0 0 0 20px rgba(124,107,255,0); } }

  .mr-badge { background: rgba(16,185,129,0.1); color: #10b981; border: 1px solid rgba(16,185,129,0.2); padding: 4px 10px; border-radius: 12px; font-size: 0.7rem; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; display: flex; align-items: center; gap: 6px; }
`;

export default function MentorshipRoom() {
  const { roomId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [peerConnected, setPeerConnected] = useState(false);
  
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  const myVideoRef = useRef(null);
  const peerVideoRef = useRef(null);
  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const streamRef = useRef(null);
  const candidatesQ = useRef([]);
  const chatScrollRef = useRef(null);

  useEffect(() => {
    socketRef.current = io('/api'.startsWith('http') ? '/api' : window.location.origin);
    
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        streamRef.current = stream;
        if (myVideoRef.current) myVideoRef.current.srcObject = stream;

        socketRef.current.emit('join-room', roomId, user?.id || 'guest');

        socketRef.current.on('user-connected', () => { setPeerConnected(false); startCall(); });
        socketRef.current.on('offer', async (d) => { await handleOffer(d.offer); });
        socketRef.current.on('answer', async (d) => { await handleAnswer(d.answer); });
        socketRef.current.on('ice-candidate', (d) => handleCandidate(d.candidate));
        
        // Chat handler
        socketRef.current.on('chat-message', (data) => {
          setMessages(prev => [...prev, data]);
        });
      })
      .catch(err => { console.error('Media error:', err); alert('Camera/mic access denied.'); });

    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      socketRef.current?.disconnect();
      pcRef.current?.close();
    };
  }, [roomId]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages]);

  const initPC = () => {
    pcRef.current?.close();
    const pc = new RTCPeerConnection(ICE_SERVERS);
    pcRef.current = pc;
    streamRef.current.getTracks().forEach(t => pc.addTrack(t, streamRef.current));
    pc.onicecandidate = e => { if (e.candidate) socketRef.current.emit('ice-candidate', { candidate: e.candidate, roomId }); };
    pc.ontrack = e => {
      setPeerConnected(true);
      if (peerVideoRef.current) peerVideoRef.current.srcObject = e.streams[0];
    };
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
    const track = type === 'vid'
      ? streamRef.current?.getVideoTracks()[0]
      : streamRef.current?.getAudioTracks()[0];
    if (track) {
      track.enabled = !track.enabled;
      type === 'vid' ? setIsVideoOn(track.enabled) : setIsAudioOn(track.enabled);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    const msg = {
      id: Date.now(),
      sender: user?.name || 'User',
      senderId: user?.id || 'guest',
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    socketRef.current.emit('chat-message', { roomId, ...msg });
    setMessages(prev => [...prev, msg]);
    setChatInput('');
  };

  return (
    <div className="mr-root">
      <style>{S}</style>
      
      {/* ══ STAGE & DOCK ══ */}
      <div className="mr-main">
        <div className="mr-topbar">
          <div className="flex items-center gap-3">
             <div className="font-bold font-display" style={{ color: '#fff', fontSize: '1.2rem', letterSpacing: '-0.5px' }}>
                ReSkill <span style={{ color: '#7c6bff' }}>Session</span>
             </div>
             <div className="px-3" style={{ borderLeft: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem' }}>
                Room: {roomId.slice(-6).toUpperCase()}
             </div>
          </div>
          <div className="mr-badge">
             <Lock size={12}/> P2P Encrypted Session
          </div>
        </div>

        <div className="mr-stage">
          {/* Peer Video */}
          <video
            ref={peerVideoRef}
            autoPlay playsInline
            className={`mr-peer-video ${!peerConnected ? 'hidden' : ''}`}
          />

          {/* Waiting UI */}
          {!peerConnected && (
            <div className="mr-waiting">
              <div className="mr-waiting-icon bg-indigo-500/10 p-4 rounded-3xl">
                 <Loader2 size={40} strokeWidth={2.5} className="animate-spin text-primary" />
              </div>
              <h2>Waiting for peer to join...</h2>
              <p>Your secure session will start automatically when they connect.</p>
            </div>
          )}

          {/* User PIP */}
          <div className="mr-self-pip">
            {isVideoOn ? (
              <video ref={myVideoRef} autoPlay playsInline muted />
            ) : (
              <div className="flex items-center justify-center h-full w-full bg-slate-900 border border-slate-800">
                <VideoOff size={32} className="text-slate-600" />
              </div>
            )}
            <div className="mr-pip-name">{user?.name} (You)</div>
          </div>

          {/* Control Dock */}
          <div className="mr-dock">
            <button className={`mr-btn ${!isAudioOn ? 'off' : ''}`} onClick={() => toggle('audio')}>
              {isAudioOn ? <Mic size={20} /> : <MicOff size={20} />}
            </button>
            <button className={`mr-btn ${!isVideoOn ? 'off' : ''}`} onClick={() => toggle('vid')}>
              {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
            </button>
            <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)', margin: '0 4px' }}/>
            <button className="mr-btn mr-btn-end" onClick={() => navigate('/')}>
              <PhoneOff size={18} /> Leave Session
            </button>
          </div>
        </div>
      </div>

      {/* ══ CHAT SIDEBAR ══ */}
      <div className="mr-sidebar">
        <div className="mr-chat-header">
           <MessageSquare size={18} className="text-primary"/>
           Session Chat
        </div>
        
        <div className="mr-chat-messages" ref={chatScrollRef}>
           {messages.length === 0 && (
             <div className="m-auto text-center opacity-40 text-sm flex flex-col items-center gap-2">
                <MessageSquare size={32} className="opacity-50" />
                No messages yet.<br/>Start the conversation!
             </div>
           )}
           {messages.map((msg, i) => {
             const isMe = msg.senderId === user?.id || msg.sender === user?.name;
             return (
               <div key={msg.id || i} style={{ display: 'flex', flexDirection: 'column' }}>
                  <div className={`mr-chat-info ${isMe ? 'mine' : ''}`}>
                     {isMe ? 'You' : msg.sender} • {msg.time}
                  </div>
                  <div className={`mr-chat-msg ${isMe ? 'mine' : 'theirs'}`}>
                     {msg.text}
                  </div>
               </div>
             )
           })}
        </div>

        <div className="mr-chat-input-area">
          <form onSubmit={sendMessage} className="mr-chat-input-form">
            <input 
              type="text" 
              className="mr-chat-input" 
              placeholder="Type a message..." 
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
            />
            <button type="submit" className="mr-chat-send" disabled={!chatInput.trim()}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
