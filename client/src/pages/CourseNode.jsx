import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, PlaySquare, Award, AlertCircle, BookOpen, Zap } from 'lucide-react';
import axios from 'axios';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

  :root {
    --bg: #06060f;
    --panel: #0c0c1a;
    --surface: #11112a;
    --border: rgba(255,255,255,0.07);
    --accent: #6c63ff;
    --accent-glow: rgba(108,99,255,0.35);
    --emerald: #00d9a3;
    --emerald-glow: rgba(0,217,163,0.3);
    --danger: #ff5e6c;
    --text: #e8e6ff;
    --muted: rgba(232,230,255,0.4);
    --font-display: 'Syne', sans-serif;
    --font-body: 'DM Sans', sans-serif;
    --nav-h: 56px;
    --sub-h: 46px;
    --header-total: 102px;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .cn-root {
    font-family: var(--font-body);
    background: var(--bg);
    min-height: 100vh;
    color: var(--text);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* ═══════════ NAVBAR ═══════════ */
  .cn-navbar {
    position: fixed;
    top: 0; left: 0; right: 0;
    z-index: 60;
    height: var(--nav-h);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    padding: 0 1.5rem;
    background: rgba(6,6,15,0.96);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    border-bottom: 1px solid var(--border);
  }
  .cn-nav-left { display: flex; align-items: center; }
  .cn-back-btn {
    display: flex; align-items: center; gap: 7px;
    font-family: var(--font-display); font-size: 0.68rem; font-weight: 700;
    letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted);
    background: none; border: none; cursor: pointer; transition: color 0.2s; padding: 0;
  }
  .cn-back-btn:hover { color: var(--text); }

  .cn-nav-center { display: flex; align-items: center; justify-content: center; gap: 8px; }
  .cn-logo-mark {
    width: 26px; height: 26px; border-radius: 7px;
    background: linear-gradient(135deg, var(--accent), #a78bfa);
    display: flex; align-items: center; justify-content: center;
    font-family: var(--font-display); font-size: 0.72rem; font-weight: 800; color: #fff;
  }
  .cn-wordmark {
    font-family: var(--font-display); font-size: 0.85rem; font-weight: 800;
    letter-spacing: 0.07em; text-transform: uppercase; color: var(--text);
  }

  .cn-nav-right { display: flex; align-items: center; justify-content: flex-end; }
  .cn-xp-badge {
    display: flex; align-items: center; gap: 6px;
    font-family: var(--font-display); font-size: 0.65rem; font-weight: 800;
    letter-spacing: 0.08em; text-transform: uppercase; color: var(--emerald);
    background: rgba(0,217,163,0.08); border: 1px solid rgba(0,217,163,0.22);
    padding: 6px 12px; border-radius: 7px; animation: fadeDown 0.35s ease;
  }
  .cn-lp-tag {
    display: flex; align-items: center; gap: 6px;
    font-family: var(--font-display); font-size: 0.63rem; font-weight: 800;
    letter-spacing: 0.1em; text-transform: uppercase; color: var(--accent);
    background: rgba(108,99,255,0.08); border: 1px solid rgba(108,99,255,0.18);
    padding: 6px 12px; border-radius: 7px;
  }
  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-6px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  /* ═══════════ SUB-HEADER ═══════════ */
  .cn-subheader {
    position: fixed;
    top: var(--nav-h); left: 0; right: 0;
    z-index: 50;
    height: var(--sub-h);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1.5rem;
    background: rgba(10,10,20,0.98);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid rgba(108,99,255,0.14);
    gap: 20px;
    overflow: hidden;
  }
  /* purple left edge accent */
  .cn-subheader::before {
    content: '';
    position: absolute;
    left: 0; top: 0; bottom: 0;
    width: 3px;
    background: linear-gradient(180deg, var(--accent) 0%, transparent 100%);
  }

  .cn-sub-left {
    display: flex; align-items: center; gap: 12px; min-width: 0;
  }
  .cn-sub-eyebrow {
    font-family: var(--font-display); font-size: 0.56rem; font-weight: 700;
    letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent);
    white-space: nowrap; flex-shrink: 0; opacity: 0.85;
  }
  .cn-sub-sep { width: 1px; height: 16px; background: rgba(255,255,255,0.1); flex-shrink: 0; }
  .cn-sub-title {
    font-family: var(--font-display); font-size: 0.88rem; font-weight: 700;
    color: var(--text); letter-spacing: 0.01em;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }

  .cn-sub-right {
    display: flex; align-items: center; gap: 18px; flex-shrink: 0;
  }

  /* now-playing pill */
  .cn-now-playing {
    display: flex; align-items: center; gap: 7px;
    padding: 5px 11px;
    background: rgba(108,99,255,0.07);
    border: 1px solid rgba(108,99,255,0.18);
    border-radius: 7px;
    max-width: 185px; overflow: hidden;
  }
  .cn-np-dot {
    width: 5px; height: 5px; border-radius: 50%;
    background: var(--accent); box-shadow: 0 0 7px var(--accent-glow);
    animation: npulse 2s ease-in-out infinite; flex-shrink: 0;
  }
  @keyframes npulse {
    0%,100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(0.7); }
  }
  .cn-np-text {
    font-size: 0.69rem; color: rgba(232,230,255,0.6);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.3;
  }
  .cn-np-text b { display: block; font-size: 0.71rem; font-weight: 600; color: var(--text); }

  /* stat pills */
  .cn-sub-stat { display: flex; align-items: center; gap: 5px; font-size: 0.71rem; color: var(--muted); white-space: nowrap; }
  .cn-sub-stat-val { font-family: var(--font-display); font-size: 0.78rem; font-weight: 700; color: var(--text); }
  .cn-sub-stat-sep { width: 1px; height: 12px; background: var(--border); }

  /* ═══════════ BODY ═══════════ */
  .cn-body {
    display: flex; flex-direction: row;
    height: 100vh;
    padding-top: var(--header-total);
  }

  /* Left: video col */
  .cn-video-col {
    flex: 1; display: flex; flex-direction: column;
    background: var(--bg); overflow: hidden;
  }
  .cn-video-wrapper {
    position: relative; width: 100%; aspect-ratio: 16/9;
    background: #000; flex-shrink: 0;
  }
  .cn-video-wrapper iframe {
    position: absolute; inset: 0; width: 100%; height: 100%; border: none;
  }
  .cn-video-accent {
    height: 2px;
    background: linear-gradient(90deg, var(--accent), var(--emerald), transparent);
    flex-shrink: 0;
  }
  .cn-about-panel { padding: 1.75rem 2rem; flex: 1; overflow: hidden; }
  .cn-about-label {
    font-family: var(--font-display); font-size: 0.6rem; font-weight: 800;
    letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent);
    display: flex; align-items: center; gap: 8px; margin-bottom: 12px;
  }
  .cn-about-label::before { content: ''; width: 18px; height: 1px; background: var(--accent); display: block; }
  .cn-about-title {
    font-family: var(--font-display); font-size: 1.45rem; font-weight: 800;
    line-height: 1.2; letter-spacing: -0.01em; margin-bottom: 10px;
  }
  .cn-about-text { font-size: 0.875rem; line-height: 1.75; color: var(--muted); font-weight: 300; }
  .cn-progress-row {
    display: flex; align-items: center; gap: 16px;
    margin-top: 1.25rem; padding-top: 1.25rem; border-top: 1px solid var(--border);
  }
  .cn-stat { display: flex; flex-direction: column; }
  .cn-stat-val { font-family: var(--font-display); font-size: 1.35rem; font-weight: 800; color: var(--text); line-height: 1; }
  .cn-stat-label { font-size: 0.68rem; color: var(--muted); letter-spacing: 0.07em; text-transform: uppercase; margin-top: 3px; }
  .cn-stat-sep { width: 1px; height: 30px; background: var(--border); }

  /* Right: panel col */
  .cn-panel-col {
    width: 375px; flex-shrink: 0; display: flex; flex-direction: column;
    background: var(--panel); border-left: 1px solid var(--border); overflow: hidden;
  }

  /* Tabs */
  .cn-tabs { display: flex; border-bottom: 1px solid var(--border); flex-shrink: 0; }
  .cn-tab {
    flex: 1; padding: 15px 8px;
    font-family: var(--font-display); font-size: 0.68rem; font-weight: 800;
    letter-spacing: 0.13em; text-transform: uppercase; color: var(--muted);
    background: none; border: none; cursor: pointer; position: relative;
    transition: color 0.2s; display: flex; align-items: center; justify-content: center; gap: 6px;
  }
  .cn-tab:hover { color: var(--text); }
  .cn-tab.tab-curr { color: var(--accent); }
  .cn-tab.tab-quiz { color: var(--emerald); }
  .cn-tab-line {
    position: absolute; bottom: 0; left: 0; right: 0;
    height: 2px; border-radius: 2px 2px 0 0;
  }
  .cn-tab.tab-curr .cn-tab-line { background: var(--accent); box-shadow: 0 0 10px var(--accent-glow); }
  .cn-tab.tab-quiz .cn-tab-line { background: var(--emerald); box-shadow: 0 0 10px var(--emerald-glow); }

  .cn-panel-head { padding: 14px 18px 8px; flex-shrink: 0; }
  .cn-panel-count {
    font-size: 0.7rem; color: var(--muted); letter-spacing: 0.05em; text-transform: uppercase;
    display: flex; align-items: center; gap: 6px;
  }
  .cn-panel-count span { color: var(--text); font-weight: 700; font-family: var(--font-display); }

  .cn-scroll {
    flex: 1; overflow-y: auto; padding: 4px 10px 10px;
    scrollbar-width: thin; scrollbar-color: rgba(108,99,255,0.25) transparent;
  }
  .cn-scroll::-webkit-scrollbar { width: 3px; }
  .cn-scroll::-webkit-scrollbar-thumb { background: rgba(108,99,255,0.25); border-radius: 3px; }

  /* Video items */
  .cn-vid-item {
    display: flex; align-items: center; gap: 12px; padding: 11px 10px;
    border-radius: 10px; cursor: pointer; border: 1px solid transparent;
    margin-bottom: 3px; text-align: left; width: 100%; background: none;
    transition: background 0.15s, border-color 0.15s;
  }
  .cn-vid-item:hover { background: rgba(255,255,255,0.035); }
  .cn-vid-item.active { background: rgba(108,99,255,0.08); border-color: rgba(108,99,255,0.22); }
  .cn-vid-num {
    width: 30px; height: 30px; border-radius: 50%; display: flex;
    align-items: center; justify-content: center;
    font-family: var(--font-display); font-size: 0.72rem; font-weight: 800; flex-shrink: 0;
    transition: background 0.15s;
  }
  .cn-vid-item.active .cn-vid-num { background: var(--accent); color: #fff; }
  .cn-vid-item:not(.active) .cn-vid-num { background: rgba(255,255,255,0.055); color: var(--muted); }
  .cn-vid-info { flex: 1; min-width: 0; }
  .cn-vid-title {
    font-size: 0.81rem; font-weight: 500; color: rgba(232,230,255,0.6); line-height: 1.35;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .cn-vid-item.active .cn-vid-title { color: var(--text); }
  .cn-vid-pulse {
    width: 6px; height: 6px; border-radius: 50%; background: var(--accent);
    box-shadow: 0 0 7px var(--accent-glow); animation: npulse 1.8s ease-in-out infinite; flex-shrink: 0;
  }

  /* Fallback */
  .cn-fallback { margin: 6px; padding: 14px; border-radius: 10px; background: var(--surface); border: 1px solid var(--border); }
  .cn-fallback-lbl { font-family: var(--font-display); font-size: 0.58rem; font-weight: 800; letter-spacing: 0.2em; text-transform: uppercase; color: var(--accent); margin-bottom: 5px; }
  .cn-fallback-txt { font-size: 0.85rem; color: var(--text); font-weight: 500; }

  /* Quiz */
  .cn-quiz-wrap { padding: 14px; display: flex; flex-direction: column; gap: 10px; height: 100%; }
  .cn-quiz-q { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 14px; font-size: 0.865rem; line-height: 1.65; color: var(--text); }
  .cn-quiz-opts { display: flex; flex-direction: column; gap: 7px; }
  .cn-option {
    display: flex; align-items: flex-start; gap: 11px; padding: 11px 13px;
    border-radius: 10px; border: 1px solid var(--border); cursor: pointer;
    transition: all 0.15s; background: rgba(255,255,255,0.02);
  }
  .cn-option:hover:not(.disabled) { background: rgba(108,99,255,0.06); border-color: rgba(108,99,255,0.28); }
  .cn-option.selected { background: rgba(108,99,255,0.09); border-color: rgba(108,99,255,0.42); }
  .cn-option.correct  { background: rgba(0,217,163,0.08);  border-color: rgba(0,217,163,0.42); }
  .cn-option.disabled { cursor: default; }
  .cn-option input[type="radio"] { margin-top: 2px; flex-shrink: 0; accent-color: var(--accent); }
  .cn-option.correct input[type="radio"] { accent-color: var(--emerald); }
  .cn-opt-label { font-size: 0.815rem; line-height: 1.4; color: rgba(232,230,255,0.65); }
  .cn-option.selected .cn-opt-label, .cn-option.correct .cn-opt-label { color: var(--text); font-weight: 500; }

  .cn-quiz-footer { margin-top: auto; padding-top: 12px; border-top: 1px solid var(--border); display: flex; flex-direction: column; gap: 9px; }
  .cn-status {
    display: flex; align-items: center; justify-content: center; gap: 7px; padding: 9px;
    border-radius: 9px; font-family: var(--font-display); font-size: 0.68rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase;
  }
  .cn-status.ok  { background: rgba(0,217,163,0.08); color: var(--emerald); }
  .cn-status.bad { background: rgba(255,94,108,0.08); color: var(--danger); }
  .cn-submit {
    width: 100%; padding: 13px; border-radius: 10px; border: none; cursor: pointer;
    font-family: var(--font-display); font-size: 0.72rem; font-weight: 800; letter-spacing: 0.13em; text-transform: uppercase;
    background: var(--emerald); color: #031a12; box-shadow: 0 0 18px var(--emerald-glow); transition: all 0.2s;
  }
  .cn-submit:hover:not(:disabled) { box-shadow: 0 0 28px rgba(0,217,163,0.5); transform: translateY(-1px); }
  .cn-submit:disabled { opacity: 0.3; cursor: not-allowed; box-shadow: none; transform: none; }

  /* Error */
  .cn-error { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; gap: 14px; text-align: center; font-family: var(--font-body); color: var(--text); background: var(--bg); }
  .cn-error h2 { font-family: var(--font-display); font-size: 1.35rem; font-weight: 800; }
  .cn-error-btn { padding: 11px 22px; background: var(--accent); color: #fff; border: none; border-radius: 9px; font-family: var(--font-display); font-size: 0.76rem; font-weight: 800; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; margin-top: 6px; }

  /* Responsive */
  @media (max-width: 900px) {
    .cn-body { flex-direction: column; height: auto; overflow: auto; }
    .cn-panel-col { width: 100%; border-left: none; border-top: 1px solid var(--border); height: 480px; }
    .cn-about-panel { display: none; }
    .cn-sub-right { display: none; }
    .cn-sub-title { font-size: 0.8rem; }
  }
`;

export default function CourseNode() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const node = state?.node;

  const [selectedOpt, setSelectedOpt] = useState('');
  const [quizStatus, setQuizStatus] = useState('idle');
  const [pointsAwarded, setPointsAwarded] = useState(false);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('curriculum');

  if (!node) {
    return (
      <>
        <style>{styles}</style>
        <div className="cn-error">
          <AlertCircle size={46} color="#ff5e6c" />
          <h2>Node not found</h2>
          <p style={{ color: 'rgba(232,230,255,0.4)', fontSize: '0.875rem' }}>Return to your Roadmap to continue.</p>
          <button className="cn-error-btn" onClick={() => navigate('/roadmap')}>Back to Roadmap</button>
        </div>
      </>
    );
  }

  const { label, youtubeQuery, quiz, videos } = node;
  const videoCount = videos?.length || 0;
  const activeVideo = videos?.[activeVideoIndex];

  const handleSubmitQuiz = async () => {
    if (!selectedOpt) return;
    if (selectedOpt === quiz.answer) {
      setQuizStatus('correct');
      try {
        const token = localStorage.getItem('reskill_token');
        await axios.post(
          'http://localhost:5000/api/roadmap/complete',
          { nodeId: node.id },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setPointsAwarded(true);
      } catch (err) {
        console.error('Failed to save points:', err);
      }
    } else {
      setQuizStatus('incorrect');
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="cn-root">

        {/* ══ NAVBAR: back · logo · xp only ══ */}
        <header className="cn-navbar">
          <div className="cn-nav-left">
            <button className="cn-back-btn" onClick={() => navigate('/roadmap')}>
              <ArrowLeft size={13} /> Roadmap
            </button>
          </div>
          <div className="cn-nav-center">
            <div className="cn-logo-mark">R</div>
            <div className="cn-wordmark">ReSkill</div>
          </div>
          <div className="cn-nav-right">
            {pointsAwarded
              ? <div className="cn-xp-badge"><Award size={12} /> +10 XP Earned</div>
              : <div className="cn-lp-tag"><Zap size={10} /> Learning Path</div>
            }
          </div>
        </header>

        {/* ══ SUB-HEADER: module title + stats live here ══ */}
        <div className="cn-subheader">
          <div className="cn-sub-left">
            <span className="cn-sub-eyebrow">Now Studying</span>
            <div className="cn-sub-sep" />
            <span className="cn-sub-title">{label}</span>
          </div>
          <div className="cn-sub-right">
            {videos?.length > 0 && (
              <div className="cn-now-playing">
                <div className="cn-np-dot" />
                <div className="cn-np-text">
                  <b>Video {activeVideoIndex + 1} / {videoCount}</b>
                  {activeVideo?.title?.slice(0, 24)}{activeVideo?.title?.length > 24 ? '…' : ''}
                </div>
              </div>
            )}
            <div className="cn-sub-stat">
              <span className="cn-sub-stat-val">{videoCount || '—'}</span>
              <span>Videos</span>
            </div>
            <div className="cn-sub-stat-sep" />
            <div className="cn-sub-stat">
              <span className="cn-sub-stat-val">{quiz ? '1' : '—'}</span>
              <span>Quiz</span>
            </div>
            <div className="cn-sub-stat-sep" />
            <div className="cn-sub-stat">
              <span className="cn-sub-stat-val">+10</span>
              <span>XP</span>
            </div>
          </div>
        </div>

        {/* ══ BODY ══ */}
        <div className="cn-body">

          {/* Left: video + about */}
          <div className="cn-video-col">
            <div className="cn-video-wrapper">
              <iframe
                src={
                  videos?.length
                    ? `https://www.youtube.com/embed/${activeVideo?.videoId}?autoplay=0&rel=0`
                    : `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(youtubeQuery || label + ' course tutorial')}`
                }
                title="YouTube video player"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="cn-video-accent" />
            <div className="cn-about-panel">
              <div className="cn-about-label">Module Overview</div>
              <h2 className="cn-about-title">{label}</h2>
              <p className="cn-about-text">
                Work through each video in the curriculum panel, then switch to Knowledge Check to verify your skills and save your progress to your ReSkill profile.
              </p>
              <div className="cn-progress-row">
                <div className="cn-stat">
                  <div className="cn-stat-val">{videoCount || '—'}</div>
                  <div className="cn-stat-label">Videos</div>
                </div>
                <div className="cn-stat-sep" />
                <div className="cn-stat">
                  <div className="cn-stat-val">{quiz ? '1' : '—'}</div>
                  <div className="cn-stat-label">Quiz</div>
                </div>
                <div className="cn-stat-sep" />
                <div className="cn-stat">
                  <div className="cn-stat-val">+10</div>
                  <div className="cn-stat-label">XP on Pass</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: tabs panel */}
          <div className="cn-panel-col">
            <div className="cn-tabs">
              <button
                className={`cn-tab ${activeTab === 'curriculum' ? 'tab-curr' : ''}`}
                onClick={() => setActiveTab('curriculum')}
              >
                <BookOpen size={12} /> Curriculum
                <span className="cn-tab-line" />
              </button>
              <button
                className={`cn-tab ${activeTab === 'quiz' ? 'tab-quiz' : ''}`}
                onClick={() => setActiveTab('quiz')}
              >
                <Zap size={12} /> Knowledge Check
                {quizStatus === 'correct' && <CheckCircle size={11} style={{ color: 'var(--emerald)' }} />}
                <span className="cn-tab-line" />
              </button>
            </div>

            {activeTab === 'curriculum' && (
              <>
                <div className="cn-panel-head">
                  <div className="cn-panel-count">
                    <PlaySquare size={12} />
                    <span>{videoCount}</span> modules available
                  </div>
                </div>
                <div className="cn-scroll">
                  {videos?.length > 0 ? videos.map((vid, idx) => {
                    const isActive = activeVideoIndex === idx;
                    return (
                      <button
                        key={idx}
                        className={`cn-vid-item ${isActive ? 'active' : ''}`}
                        onClick={() => setActiveVideoIndex(idx)}
                      >
                        <div className="cn-vid-num">{idx + 1}</div>
                        <div className="cn-vid-info">
                          <div className="cn-vid-title">{vid.title}</div>
                        </div>
                        {isActive && <div className="cn-vid-pulse" />}
                      </button>
                    );
                  }) : (
                    <div className="cn-fallback">
                      <div className="cn-fallback-lbl">Search Query</div>
                      <div className="cn-fallback-txt">{youtubeQuery || label}</div>
                    </div>
                  )}
                </div>
              </>
            )}

            {activeTab === 'quiz' && (
              <div className="cn-scroll">
                {quiz ? (
                  <div className="cn-quiz-wrap">
                    <div className="cn-quiz-q">{quiz.question}</div>
                    <div className="cn-quiz-opts">
                      {quiz.options.map((opt, i) => {
                        const isSelected = selectedOpt === opt;
                        const isCorrect = quizStatus === 'correct' && opt === quiz.answer;
                        return (
                          <label
                            key={i}
                            className={`cn-option ${isSelected ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${quizStatus === 'correct' ? 'disabled' : ''}`}
                          >
                            <input
                              type="radio" name="quiz" value={opt} checked={isSelected}
                              onChange={(e) => { setSelectedOpt(e.target.value); setQuizStatus('idle'); }}
                              disabled={quizStatus === 'correct'}
                            />
                            <span className="cn-opt-label">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                    <div className="cn-quiz-footer">
                      {quizStatus === 'incorrect' && (
                        <div className="cn-status bad"><AlertCircle size={12} /> Incorrect — try again</div>
                      )}
                      {quizStatus === 'correct' && (
                        <div className="cn-status ok"><CheckCircle size={12} /> Module Verified!</div>
                      )}
                      <button
                        className="cn-submit"
                        onClick={handleSubmitQuiz}
                        disabled={!selectedOpt || quizStatus === 'correct'}
                      >
                        Submit Answer
                      </button>
                    </div>
                  </div>
                ) : (
                  <p style={{ color: 'var(--muted)', fontSize: '0.85rem', textAlign: 'center', padding: '3rem 1rem' }}>
                    No validation task for this module.
                  </p>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </>
  );
}