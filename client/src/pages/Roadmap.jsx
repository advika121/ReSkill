import { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Stars, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Map, RefreshCw, CheckCircle, Circle, Clock } from 'lucide-react';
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

function SkillNode({ node, onClick, selected }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const color = STATUS_COLOR[node.status];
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

      <Text
        position={[0, -0.75, 0]}
        fontSize={0.22}
        color={hovered || selected ? '#fff' : '#9090bb'}
        anchorX="center"
        anchorY="middle"
        maxWidth={2}
      >
        {node.label}
      </Text>
    </group>
  );
}

function Edge({ start, end }) {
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

function Scene({ nodes, edges, onSelect, selected }) {
  return (
    <>
      <Stars radius={60} depth={40} count={1200} factor={3} fade />
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1.2} color="#7c3aed" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#06d6a0" />
      <pointLight position={[0, 10, -10]} intensity={0.6} color="#ec4899" />

      {edges.map(([from, to], i) => {
        const n1 = nodes.find(n => n.id === from);
        const n2 = nodes.find(n => n.id === to);
        if (!n1 || !n2) return null;
        return <Edge key={i} start={n1.position} end={n2.position} />;
      })}

      {nodes.map((node) => (
        <SkillNode
          key={node.id}
          node={node}
          onClick={onSelect}
          selected={selected?.id === node.id}
        />
      ))}

      <OrbitControls autoRotate autoRotateSpeed={0.4} enablePan={false} />
    </>
  );
}

const ROLES = [
  { value: 'fullstack',   label: 'Full-Stack Engineer' },
  { value: 'datascience', label: 'Data Scientist' },
];

export default function Roadmap() {
  const [role, setRole] = useState('fullstack');
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRoadmap = async (r) => {
    setLoading(true);
    setSelected(null);
    try {
      const { data: res } = await axios.get(`http://localhost:5000/api/roadmap/${r}`);
      setData(res);
    } catch {
      // Fallback data if backend not running
      setData({
        nodes: [
          { id: 'html', label: 'HTML & CSS', status: 'done', position: [-4, 0, 0] },
          { id: 'js', label: 'JavaScript', status: 'done', position: [-2, 1.5, 1] },
          { id: 'react', label: 'React', status: 'in-progress', position: [0, 2.5, 0] },
          { id: 'node', label: 'Node.js', status: 'in-progress', position: [0, 0, 2] },
          { id: 'db', label: 'Databases', status: 'pending', position: [2, 1.5, 1] },
          { id: 'api', label: 'REST APIs', status: 'pending', position: [2.5, -0.5, 0] },
          { id: 'docker', label: 'Docker', status: 'pending', position: [4, 0.5, 2] },
          { id: 'system', label: 'System Design', status: 'pending', position: [4, 2.5, 0] },
        ],
        edges: [
          ['html','js'],['js','react'],['js','node'],
          ['react','api'],['node','db'],['db','api'],
          ['api','docker'],['docker','system']
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRoadmap(role); }, [role]);

  const stats = data ? {
    done: data.nodes.filter(n => n.status === 'done').length,
    inProgress: data.nodes.filter(n => n.status === 'in-progress').length,
    total: data.nodes.length,
  } : { done: 0, inProgress: 0, total: 0 };

  const progress = stats.total ? Math.round((stats.done / stats.total) * 100) : 0;

  return (
    <main className="roadmap-page">
      {/* Header */}
      <div className="roadmap-header">
        <div className="container roadmap-header__inner">
          <div className="flex items-center gap-3">
            <div className="page-icon">
              <Map size={20} />
            </div>
            <div>
              <h1 className="font-display roadmap-title">3D Skill Roadmap</h1>
              <p className="roadmap-subtitle">Drag to explore · Click nodes to inspect · Hover for details</p>
            </div>
          </div>

          <div className="roadmap-controls">
            <select
              className="role-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              id="roadmap-role-select"
            >
              {ROLES.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
            <button className="btn btn-secondary btn-sm" onClick={() => fetchRoadmap(role)}>
              <RefreshCw size={14} />
              Refresh
            </button>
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
                <span className="progress-stat__dot" style={{ background: STATUS_COLOR['in-progress'] }} />
                <span>{stats.inProgress} In Progress</span>
              </div>
              <div className="progress-stat">
                <span className="progress-stat__dot" style={{ background: STATUS_COLOR.pending }} />
                <span>{stats.total - stats.done - stats.inProgress} Pending</span>
              </div>
            </div>
          </div>

          {/* Selected Node Detail */}
          {selected ? (
            <div className="node-detail card">
              <div className="node-detail__header">
                <div className="node-detail__dot" style={{ background: STATUS_COLOR[selected.status] }} />
                <h3 className="node-detail__name">{selected.label}</h3>
              </div>
              <span className={`badge ${
                selected.status === 'done' ? 'badge-green' :
                selected.status === 'in-progress' ? 'badge-amber' : 'badge-purple'
              }`}>
                {selected.status === 'done' ? '✓ Completed' :
                 selected.status === 'in-progress' ? '⏳ In Progress' : '○ Not Started'}
              </span>
              <p className="node-detail__desc">
                {selected.status === 'done'
                  ? `Great work! You've mastered ${selected.label}. Use this skill as a foundation for advancing to the next node.`
                  : selected.status === 'in-progress'
                  ? `You're current working on ${selected.label}. Keep going — consistent practice is the key to mastery.`
                  : `${selected.label} is next on your path. Completing prerequisite nodes will unlock clear learning resources for this skill.`
                }
              </p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>
                Find Resources →
              </button>
            </div>
          ) : (
            <div className="node-detail card node-detail--empty">
              <Map size={28} strokeWidth={1.5} />
              <p>Click any node in the 3D map to see details, learning resources, and your progress.</p>
            </div>
          )}

          {/* Node List */}
          {data && (
            <div className="node-list">
              <h4 className="node-list__title">All Skills</h4>
              {data.nodes.map((node) => {
                const Icon = STATUS_ICON[node.status];
                return (
                  <button
                    key={node.id}
                    className={`node-list-item ${selected?.id === node.id ? 'node-list-item--active' : ''}`}
                    onClick={() => setSelected(node)}
                  >
                    <Icon size={15} style={{ color: STATUS_COLOR[node.status], flexShrink: 0 }} />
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
