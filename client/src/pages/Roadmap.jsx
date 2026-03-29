import { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Map, CheckCircle, Circle, Clock, Sparkles, Save, ArrowLeft, BookOpen, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import './Roadmap.css';

const STATUS_COLOR = {
  done:        '#06d6a0',
  'in-progress': '#f59e0b',
  pending:     '#5a5a8a',
};

const STATUS_ICON = {
  done:        CheckCircle,
  'in-progress': Clock,
  pending:     Circle,
};

function SkillNode({ node, onClick, selected, onStartModule }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const color = STATUS_COLOR[node.status] || '#5a5a8a';
  const emissiveColor = hovered || selected ? color : '#000';

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.004;
      const t = state.clock.getElapsedTime();
      meshRef.current.position.y = node.position[1] + Math.sin(t * 0.8 + node.position[0]) * 0.12;
    }
  });

  return (
    <group position={node.position}>
      <mesh
        ref={meshRef}
        onClick={() => onClick(node)}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        scale={hovered || selected ? 1.2 : 1}
      >
        <icosahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={hovered || selected ? 0.6 : 0.15}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Glow ring */}
      {(hovered || selected) && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.04, 8, 32]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1} />
        </mesh>
      )}

      {/* 2D HTML Overlay */}
      <Html position={[0, -0.85, 0]} center zIndexRange={[100, 0]}>
        <div style={{ pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
          <div style={{ 
            background: hovered || selected ? color : 'rgba(2, 6, 23, 0.8)', 
            border: `1px solid ${color}`,
            color: hovered || selected ? '#020617' : '#cbd5e1',
            padding: '6px 14px', 
            borderRadius: '20px', 
            fontSize: '14px', 
            fontWeight: 'bold',
            whiteSpace: 'nowrap',
            boxShadow: hovered || selected ? `0 0 15px ${color}` : 'none',
            transition: 'all 0.2s',
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            {node.status === 'done' && <CheckCircle size={14} />}
            {node.status === 'in-progress' && <Clock size={14} />}
            {node.status === 'pending' && <Circle size={14} />}
            {node.label}
          </div>
          
          {(hovered || selected) && (
            <button 
              onClick={(e) => { e.stopPropagation(); onStartModule(node); }}
              style={{
                pointerEvents: 'auto',
                background: '#4f46e5',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 4px 15px rgba(79, 70, 229, 0.5)',
                transition: 'transform 0.1s'
              }}
              onMouseOver={(e) => e.target.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
            >
              Start Learning →
            </button>
          )}
        </div>
      </Html>
    </group>
  );
}

function Edge({ start, end }) {
  if (!start || !end) return null;
  const points = [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end),
  ];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color="#2a2a4a" linewidth={1} />
    </line>
  );
}

function Scene({ nodes, edges, onSelect, selected, onStartModule }) {
  return (
    <>
      <Stars radius={60} depth={40} count={1200} factor={3} fade />
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.2} color="#7c3aed" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#06d6a0" />
      <pointLight position={[0, 10, -10]} intensity={0.6} color="#ec4899" />

      {edges && edges.map(([from, to], i) => {
        const n1 = nodes.find(n => n.id === from);
        const n2 = nodes.find(n => n.id === to);
        if (!n1 || !n2) return null;
        return <Edge key={i} start={n1.position} end={n2.position} />;
      })}

      {nodes && nodes.map((node) => (
        <SkillNode
          key={node.id}
          node={node}
          onClick={onSelect}
          selected={selected?.id === node.id}
          onStartModule={onStartModule}
        />
      ))}

      <OrbitControls autoRotate autoRotateSpeed={0.4} enablePan={false} />
    </>
  );
}

export default function Roadmap() {
  const [viewMode, setViewMode] = useState('library'); // 'library' or 'viewer'
  const [roadmapsList, setRoadmapsList] = useState([]);
  const [completedNodeIds, setCompletedNodeIds] = useState([]);
  
  const [topic, setTopic] = useState('');
  const [data, setData] = useState(null); // The active roadmap graph
  const [activeTopic, setActiveTopic] = useState(''); // Tracking active name in viewer
  const [selected, setSelected] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  const navigate = useNavigate();
  const { user } = useAuth();

  const fetchMyRoadmaps = async () => {
    const token = localStorage.getItem('reskill_token');
    if (!token) return;
    try {
      setLoading(true);
      const { data: res } = await axios.get('http://localhost:5000/api/roadmap/my', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.roadmaps) setRoadmapsList(res.roadmaps);
      if (res.completedNodes) setCompletedNodeIds(res.completedNodes);
    } catch (err) {
      console.error(err);
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchMyRoadmaps();
  }, []);

  const openRoadmap = (map) => {
    // Deep copy data to apply states safely
    const loadedMap = JSON.parse(JSON.stringify(map.data));
    if (completedNodeIds.length > 0) {
      loadedMap.nodes = loadedMap.nodes.map(n => ({
        ...n,
        status: completedNodeIds.includes(n.id) ? 'done' : n.status
      }));
    }
    setData(loadedMap);
    setActiveTopic(map.topic);
    setHasUnsavedChanges(false);
    setViewMode('viewer');
  };

  const generateRoadmap = async (e) => {
    if (e) e.preventDefault();
    if (!topic.trim()) return;
    
    // Check local active map count directly if needed
    const activeRoadmaps = roadmapsList.filter(r => !r.isCompleted);
    if (activeRoadmaps.length >= 3) {
      return alert("You can only have 3 active Roadmaps at a time. Complete one to unlock a new slot!");
    }

    setLoading(true);
    setSelected(null);
    try {
      const { data: res } = await axios.post(`http://localhost:5000/api/roadmap/generate`, { topic });
      setData(res);
      setActiveTopic(topic);
      setHasUnsavedChanges(true);
      setViewMode('viewer');
      setTopic('');
    } catch (err) {
      console.error(err);
      alert("AI Generation failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const saveToProfile = async () => {
    if (!data) return;
    const token = localStorage.getItem('reskill_token');
    if (!token) return alert('Please log in to save your roadmap!');
    try {
      setSaving(true);
      await axios.post('http://localhost:5000/api/roadmap/save', { topic: activeTopic, roadmap: data }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHasUnsavedChanges(false);
      alert('Success! Custom Roadmap saved to your Library.');
      fetchMyRoadmaps(); // Refresh list
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to save roadmap.');
    } finally {
      setSaving(false);
    }
  };

  const stats = data && data.nodes ? {
    done: data.nodes.filter(n => n.status === 'done').length,
    inProgress: data.nodes.filter(n => n.status === 'in-progress').length,
    total: data.nodes.length,
  } : { done: 0, inProgress: 0, total: 0 };

  const progress = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;
  
  const activeRoadmapsCount = roadmapsList.filter(r => !r.isCompleted).length;

  if (viewMode === 'library') {
    return (
      <main className="section container roadmap-library pt-24">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="font-display text-4xl mb-2">My Skill Roadmaps</h1>
            <p className="text-secondary">Track, view, and organize your learning paths.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {roadmapsList.map((map, i) => {
            // Calculate progress for library cards
            const total = map.data?.nodes?.length || 1;
            const done = map.data?.nodes?.filter(n => completedNodeIds.includes(n.id)).length || 0;
            const p = Math.round((done / total) * 100);

            return (
              <div key={map.id || i} className="card glass border-subtle hover:border-primary transition-all cursor-pointer flex flex-col justify-between" onClick={() => openRoadmap(map)}>
                <div>
                  <h3 className="font-display text-xl font-bold mb-3">{map.topic}</h3>
                  <div className="flex items-center gap-2 mb-4">
                    <span className={`badge ${map.isCompleted ? 'badge-green' : 'badge-purple'}`}>
                      {map.isCompleted ? 'Completed' : 'Active'}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4">
                  <div className="flex justify-between text-xs text-secondary mb-1">
                    <span>Progress</span>
                    <span>{p}%</span>
                  </div>
                  <div className="progress-bar" style={{ height: '6px' }}>
                    <div className="progress-bar__fill" style={{ width: `${p}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Generate Map Widget */}
        <div className="card border-subtle bg-surface max-w-2xl mx-auto rounded-2xl relative overflow-hidden">
          {activeRoadmapsCount >= 3 && (
            <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-6 text-center">
              <Lock size={32} className="text-warning mb-3" />
              <h3 className="text-lg font-bold">Slot Limit Reached</h3>
              <p className="text-secondary text-sm">You have 3 active roadmaps. Focus on completing them before generating new skills!</p>
            </div>
          )}
          
          <h2 className="text-xl font-bold mb-2">AI Generator</h2>
          <p className="text-secondary text-sm mb-6">Create a highly detailed 3D learning pathway mapped directly from YouTube curations to master absolutely anything.</p>
          
          <form className="flex flex-col md:flex-row gap-3 relative z-20" onSubmit={generateRoadmap}>
            <input
              type="text"
              required
              placeholder="E.g. Full-Stack Web3, Cloud Security..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="input flex-1"
              style={{ pointerEvents: 'auto', zIndex: 30 }}
            />
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ pointerEvents: 'auto', zIndex: 30 }}>
              <Sparkles size={16} />
              {loading ? 'Analyzing Topic...' : 'Create Roadmap'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  // VIEWER HTML
  return (
    <main className="roadmap-page">
      {/* Header */}
      <div className="roadmap-header">
        <div className="container roadmap-header__inner" style={{ flexWrap: 'nowrap' }}>
          <div className="flex items-center gap-4">
            <button className="btn btn-secondary btn-sm" onClick={() => setViewMode('library')}>
              <ArrowLeft size={16} /> Library
            </button>
            <div className="page-icon hide-on-mobile">
              <Map size={20} />
            </div>
            <div>
              <h1 className="font-display roadmap-title text-2xl truncate max-w-sm">{activeTopic || '3D Map'}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">            
            {hasUnsavedChanges && (
              <button 
                onClick={saveToProfile} 
                className="btn btn-primary btn-sm"
                disabled={saving}
              >
                <Save size={14} /> 
                {saving ? 'Saving...' : 'Save to Profile'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="roadmap-body">
        {/* 3D Canvas */}
        <div className="roadmap-canvas">
          {!loading && data && (
            <Canvas camera={{ position: [0, 2, 12], fov: 55 }}>
              <Suspense fallback={null}>
                <Scene
                  nodes={data.nodes}
                  edges={data.edges}
                  onSelect={setSelected}
                  selected={selected}
                  onStartModule={(n) => navigate(`/roadmap/learn/${n.id}`, { state: { node: n, allNodes: data.nodes } })}
                />
              </Suspense>
            </Canvas>
          )}
          {loading && (
            <div className="roadmap-loading">
              <div className="roadmap-loading__spinner" />
              <p>Generating your 3D roadmap...</p>
            </div>
          )}
        </div>

        {/* Sidebar Panel */}
        <aside className="roadmap-panel">
          {/* Progress */}
          <div className="progress-card card">
            <h3 className="progress-card__title">Your Progress</h3>
            <div className="progress-bar-wrap">
              <div className="progress-bar">
                <div className="progress-bar__fill" style={{ width: `${progress}%` }} />
              </div>
              <span className="progress-percent">{progress}%</span>
            </div>
            <div className="progress-stats">
              <div className="progress-stat">
                <span className="progress-stat__dot" style={{ background: STATUS_COLOR.done }} />
                <span>{stats.done} Done</span>
              </div>
              <div className="progress-stat">
                <span className="progress-stat__dot" style={{ background: STATUS_COLOR.pending }} />
                <span>{stats.total - stats.done} Pending</span>
              </div>
            </div>
          </div>

          {/* Selected Node Detail */}
          {selected ? (
            <div className="node-detail card">
              <div className="node-detail__header">
                <div className="node-detail__dot" style={{ background: STATUS_COLOR[selected.status] || '#5a5a8a' }} />
                <h3 className="node-detail__name">{selected.label}</h3>
              </div>
              <span className={`badge ${
                selected.status === 'done' ? 'badge-green' : 'badge-purple'
              }`}>
                {selected.status === 'done' ? '✓ Completed' : '○ Not Started'}
              </span>
              <p className="node-detail__desc">
                {selected.status === 'done'
                  ? `Great work! You've mastered ${selected.label}.`
                  : `${selected.label} is available. Click Start Learning to begin the module!`
                }
              </p>
              <button 
                className="btn btn-primary btn-sm" 
                style={{ marginTop: 8 }}
                onClick={() => navigate(`/roadmap/learn/${selected.id}`, { state: { node: selected, allNodes: data.nodes } })}
              >
                Start Learning →
              </button>
            </div>
          ) : (
            <div className="node-detail card node-detail--empty">
              <Map size={28} strokeWidth={1.5} />
              <p>Click any node in the 3D map to see details, learning resources, and your progress.</p>
            </div>
          )}

          {/* Node List */}
          {data && data.nodes && (
            <div className="node-list">
              <h4 className="node-list__title">All Skills</h4>
              {data.nodes.map((node) => {
                const Icon = STATUS_ICON[node.status] || Circle;
                return (
                  <button
                    key={node.id}
                    className={`node-list-item ${selected?.id === node.id ? 'node-list-item--active' : ''}`}
                    onClick={() => setSelected(node)}
                  >
                    <Icon size={15} style={{ color: STATUS_COLOR[node.status] || '#5a5a8a', flexShrink: 0 }} />
                    <span>{node.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
