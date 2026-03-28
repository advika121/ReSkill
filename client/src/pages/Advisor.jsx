import { useState, useRef, useEffect } from 'react';
import { Brain, Send, Mic, MicOff, Sparkles, Globe, RefreshCw, User } from 'lucide-react';
import axios from 'axios';
import './Advisor.css';

const WELCOME = {
  role: 'assistant',
  content: "👋 Hey! I'm your **AI Career Advisor**, powered by live web search and real-time market data.\n\nI can help you with:\n- 🎯 Career pivots & strategy\n- 📊 Skill gap analysis\n- 💰 Salary negotiation tactics\n- 🔥 Trending roles & companies\n- 🗺️ Building your learning roadmap\n\nWhat's on your mind? Tell me your current role and where you want to go.",
};

const SUGGESTIONS = [
  "I'm a frontend dev. How do I become a full-stack engineer?",
  "What skills are most in-demand for ML engineers in 2025?",
  "Help me prepare for a senior engineering interview at a FAANG company",
  "How do I negotiate a 30% salary increase?",
];

function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>')
    .replace(/\n/g, '<br />');
}

export default function Advisor() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', content: trimmed };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await axios.post('http://localhost:5000/api/advisor/chat', {
        message: trimmed,
        history: messages,
      });
      setMessages(prev => [...prev, data]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: "⚠️ The advisor is offline right now (backend not running). Start the server with `npm run dev` in the `/server` folder.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const toggleVoice = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Speech recognition not supported in this browser.');
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    if (!listening) {
      setListening(true);
      recognition.start();
      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript;
        setInput(transcript);
        setListening(false);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
    }
  };

  return (
    <main className="advisor-page">
      <div className="advisor-layout">
        {/* Sidebar */}
        <aside className="advisor-sidebar">
          <div className="advisor-sidebar__header">
            <div className="advisor-sidebar__icon">
              <Brain size={22} strokeWidth={1.8} />
            </div>
            <div>
              <h2 className="advisor-sidebar__title font-display">AI Advisor</h2>
              <p className="advisor-sidebar__status">
                <span className="status-dot" />
                Live · Web-Powered
              </p>
            </div>
          </div>

          <div className="advisor-sidebar__features">
            <div className="advisor-feature">
              <Globe size={16} />
              <span>Real-time web search</span>
            </div>
            <div className="advisor-feature">
              <Sparkles size={16} />
              <span>Personalized to your path</span>
            </div>
            <div className="advisor-feature">
              <RefreshCw size={16} />
              <span>Learns from your feedback</span>
            </div>
          </div>

          <div className="advisor-sidebar__tips">
            <p className="tips-label">💡 Try asking about</p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                className="suggestion-chip"
                onClick={() => send(s)}
              >
                {s}
              </button>
            ))}
          </div>

          <button
            className="btn btn-secondary advisor-sidebar__clear"
            onClick={() => setMessages([WELCOME])}
          >
            <RefreshCw size={14} />
            New Conversation
          </button>
        </aside>

        {/* Chat Area */}
        <div className="advisor-chat">
          <div className="advisor-chat__messages">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`message message--${msg.role} animate-fade-up`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="message__avatar">
                  {msg.role === 'assistant'
                    ? <Brain size={16} strokeWidth={2} />
                    : <User size={16} strokeWidth={2} />
                  }
                </div>
                <div className="message__bubble">
                  <div
                    className="message__content"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(msg.content) }}
                  />
                </div>
              </div>
            ))}

            {loading && (
              <div className="message message--assistant animate-fade-in">
                <div className="message__avatar">
                  <Brain size={16} strokeWidth={2} />
                </div>
                <div className="message__bubble">
                  <div className="typing-indicator">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <div className="advisor-chat__input-area">
            <div className="input-bar">
              <textarea
                ref={inputRef}
                className="input-bar__textarea"
                placeholder="Ask your AI advisor anything about your career..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                rows={1}
                id="advisor-input"
              />
              <div className="input-bar__actions">
                <button
                  className={`input-bar__voice ${listening ? 'input-bar__voice--active' : ''}`}
                  onClick={toggleVoice}
                  title="Voice input"
                >
                  {listening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => send(input)}
                  disabled={loading || !input.trim()}
                  id="advisor-send"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
            <p className="input-bar__hint">
              Press <kbd>Enter</kbd> to send · <kbd>Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
