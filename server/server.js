import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'ReSkill Backend is Running 🚀' });
});

// ── AI Career Advisor ─────────────────────────────────────────────────────────
app.post('/api/advisor/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    // Placeholder — wire up LangChain + Tavily here with your API keys
    const mockResponses = [
      `Great question! Based on current market trends, roles in ${message.includes('data') ? 'Data Science & ML Engineering' : 'Full-Stack Development'} are seeing 40% YoY growth. Let me pull the latest intel for you.`,
      `I've searched the web for real-time data on this. The top companies hiring right now include Google, Stripe, and several Series-B startups. Want me to map out the skills gap?`,
      `Your next step should be: 1) Master system design fundamentals, 2) Build 2 portfolio projects, 3) Get active on LinkedIn. Want a personalized 12-week roadmap?`,
    ];
    const reply = mockResponses[Math.floor(Math.random() * mockResponses.length)];

    res.json({ role: 'assistant', content: reply });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Roadmap Data ──────────────────────────────────────────────────────────────
app.get('/api/roadmap/:role', (req, res) => {
  const { role } = req.params;

  const roadmaps = {
    'fullstack': {
      nodes: [
        { id: 'html', label: 'HTML & CSS', status: 'done', position: [-4, 0, 0] },
        { id: 'js', label: 'JavaScript', status: 'done', position: [-2, 1, 0] },
        { id: 'react', label: 'React', status: 'in-progress', position: [0, 2, 0] },
        { id: 'node', label: 'Node.js', status: 'in-progress', position: [0, 0, 1] },
        { id: 'db', label: 'Databases', status: 'pending', position: [2, 1, 1] },
        { id: 'api', label: 'REST & GraphQL', status: 'pending', position: [2, -1, 0] },
        { id: 'docker', label: 'Docker & DevOps', status: 'pending', position: [4, 0, 2] },
        { id: 'system', label: 'System Design', status: 'pending', position: [4, 2, 0] },
      ],
      edges: [
        ['html', 'js'], ['js', 'react'], ['js', 'node'],
        ['react', 'api'], ['node', 'db'], ['db', 'api'],
        ['api', 'docker'], ['docker', 'system'],
      ],
    },
    'datascience': {
      nodes: [
        { id: 'python', label: 'Python', status: 'done', position: [-4, 0, 0] },
        { id: 'stat', label: 'Statistics', status: 'done', position: [-2, 1, 0] },
        { id: 'pandas', label: 'Pandas & NumPy', status: 'in-progress', position: [0, 2, 0] },
        { id: 'viz', label: 'Data Visualization', status: 'pending', position: [0, 0, 1] },
        { id: 'ml', label: 'Machine Learning', status: 'pending', position: [2, 1, 1] },
        { id: 'dl', label: 'Deep Learning', status: 'pending', position: [4, 2, 0] },
        { id: 'mlops', label: 'MLOps', status: 'pending', position: [4, 0, 2] },
      ],
      edges: [
        ['python', 'stat'], ['python', 'pandas'],
        ['stat', 'ml'], ['pandas', 'viz'], ['pandas', 'ml'],
        ['ml', 'dl'], ['dl', 'mlops'],
      ],
    },
  };

  const data = roadmaps[role.toLowerCase()] || roadmaps['fullstack'];
  res.json(data);
});

// ── Jobs ──────────────────────────────────────────────────────────────────────
app.get('/api/jobs', (req, res) => {
  const jobs = [
    { id: 1, title: 'Senior Full-Stack Engineer', company: 'Stripe', location: 'Remote', salary: '$160k–$220k', match: 92, tags: ['React', 'Node.js', 'PostgreSQL'] },
    { id: 2, title: 'Frontend Engineer', company: 'Vercel', location: 'San Francisco, CA', salary: '$140k–$180k', match: 88, tags: ['React', 'TypeScript', 'Next.js'] },
    { id: 3, title: 'Backend Engineer', company: 'Supabase', location: 'Remote', salary: '$120k–$160k', match: 85, tags: ['Node.js', 'PostgreSQL', 'Go'] },
    { id: 4, title: 'ML Engineer', company: 'Cohere', location: 'Remote', salary: '$150k–$210k', match: 78, tags: ['Python', 'PyTorch', 'MLOps'] },
    { id: 5, title: 'DevOps Engineer', company: 'Cloudflare', location: 'Austin, TX', salary: '$130k–$170k', match: 75, tags: ['Docker', 'Kubernetes', 'Terraform'] },
  ];
  res.json(jobs);
});

// ── Mentors ───────────────────────────────────────────────────────────────────
app.get('/api/mentors', (req, res) => {
  const mentors = [
    { id: 1, name: 'Sarah Chen', role: 'Staff Engineer @ Google', avatar: 'SC', expertise: ['System Design', 'Career Growth'], rating: 4.9, sessions: 312, price: '$120/hr' },
    { id: 2, name: 'Marcus Williams', role: 'Head of ML @ Anthropic', avatar: 'MW', expertise: ['Machine Learning', 'Research'], rating: 4.8, sessions: 187, price: '$150/hr' },
    { id: 3, name: 'Priya Patel', role: 'CTO @ Series-B Startup', avatar: 'PP', expertise: ['Leadership', 'Startups', 'Fundraising'], rating: 5.0, sessions: 94, price: '$200/hr' },
    { id: 4, name: 'Alex Kim', role: 'Senior SWE @ Stripe', avatar: 'AK', expertise: ['Backend', 'Payments', 'Go'], rating: 4.7, sessions: 256, price: '$100/hr' },
  ];
  res.json(mentors);
});

// ── Interview Questions ────────────────────────────────────────────────────────
app.post('/api/interview/evaluate', (req, res) => {
  const { question, answer } = req.body;
  // Placeholder scoring — integrate with Claude/GPT in production
  const score = Math.floor(Math.random() * 30) + 70;
  const feedback = [
    "Strong opening with clear structure using the STAR method.",
    "Consider quantifying your impact — numbers make stories memorable.",
    "Great depth on technical choices. Add a brief mention of trade-offs next time.",
  ];
  res.json({ score, feedback, suggested: "Try opening with the outcome first, then explain how you got there." });
});

app.listen(PORT, () => {
  console.log(`\n🚀 ReSkill Backend running at http://localhost:${PORT}`);
});
