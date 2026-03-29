import { useState, useEffect } from 'react';
import { Briefcase, MapPin, DollarSign, TrendingUp, Filter, Search, ExternalLink, MessageSquare, Loader2 } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Jobs.css';

const MOCK_JOBS = [
  { id: 1, title: 'Senior Full-Stack Engineer', company: 'Stripe', location: 'Remote', salary: '$160k–$220k', match: 92, tags: ['React', 'Node.js', 'PostgreSQL'], type: 'Full-time', posted: '2d ago' },
  { id: 2, title: 'Frontend Engineer', company: 'Vercel', location: 'San Francisco, CA', salary: '$140k–$180k', match: 88, tags: ['React', 'TypeScript', 'Next.js'], type: 'Full-time', posted: '1d ago' },
  { id: 3, title: 'Backend Engineer', company: 'Supabase', location: 'Remote', salary: '$120k–$160k', match: 85, tags: ['Node.js', 'PostgreSQL', 'Go'], type: 'Full-time', posted: '3d ago' },
  { id: 4, title: 'ML Engineer', company: 'Cohere', location: 'Remote', salary: '$150k–$210k', match: 78, tags: ['Python', 'PyTorch', 'MLOps'], type: 'Full-time', posted: '5d ago' },
  { id: 5, title: 'DevOps Engineer', company: 'Cloudflare', location: 'Austin, TX', salary: '$130k–$170k', match: 75, tags: ['Docker', 'Kubernetes', 'Terraform'], type: 'Full-time', posted: '1w ago' },
  { id: 6, title: 'React Native Developer', company: 'Linear', location: 'Remote', salary: '$110k–$150k', match: 72, tags: ['React Native', 'TypeScript', 'iOS'], type: 'Full-time', posted: '1w ago' },
];

const COURSES = [
  { title: 'Complete React Developer', provider: 'Zero to Mastery', duration: '40h', match: 95, level: 'Intermediate' },
  { title: 'Node.js – The Complete Guide', provider: 'Udemy', duration: '28h', match: 90, level: 'Intermediate' },
  { title: 'System Design Masterclass', provider: 'ByteByteGo', duration: '15h', match: 88, level: 'Advanced' },
  { title: 'TypeScript Deep Dive', provider: 'Traversy Media', duration: '10h', match: 82, level: 'Intermediate' },
];

function MatchBar({ value }) {
  const color = value >= 90 ? 'var(--accent)' : value >= 75 ? 'var(--warning)' : 'var(--primary-light)';
  return (
    <div className="match-bar">
      <div className="match-bar__track">
        <div className="match-bar__fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="match-bar__label" style={{ color }}>{value}% Match</span>
    </div>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [applying, setApplying] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await axios.get('/api/jobs');
      setJobs(data);
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    if (!user) return alert('Please login to apply');
    setApplying(jobId);
    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post(`/api/jobs/${jobId}/apply`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchJobs(); // Refresh to show applied status
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to apply');
    } finally {
      setApplying(null);
    }
  };

  const filtered = jobs.filter(j => {
    const matchesSearch = j.title.toLowerCase().includes(search.toLowerCase()) ||
                          j.company.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'remote' && j.location === 'Remote');
    return matchesSearch && matchesFilter;
  });

  if (loading) return <div className="p-20 text-center opacity-50"><Loader2 className="animate-spin inline mr-2"/> Loading vacancies...</div>;

  return (
    <main className="jobs-page">
      <div className="jobs-header">
        <div className="container jobs-header__inner">
          <div>
            <div className="flex items-center gap-3" style={{ marginBottom: 6 }}>
              <div className="page-icon-sm">
                <Briefcase size={18} />
              </div>
              <h1 className="font-display jobs-title">Jobs & Courses</h1>
            </div>
            <p className="jobs-subtitle">
              Personalized matches scored against your roadmap • Updated daily
            </p>
          </div>
          <div className="jobs-search-bar">
            <Search size={16} className="jobs-search-bar__icon" />
            <input
              className="jobs-search-bar__input"
              placeholder="Search jobs, companies, skills..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              id="jobs-search"
            />
          </div>
          <div className="jobs-filters">
            {['all', 'remote'].map(f => (
              <button
                key={f}
                className={`filter-btn ${filter === f ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' ? 'All Jobs' : 'Remote Only'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container jobs-body">
        <div className="jobs-grid-section">
          <h2 className="section-label">
            <TrendingUp size={16} />
            Top Job Matches <span className="section-label__count">{filtered.length}</span>
          </h2>
          <div className="jobs-grid">
            {filtered.map(job => (
              <div className="job-card card" key={job.id}>
                <div className="job-card__top">
                  <div className="job-company-logo">{job.company[0]}</div>
                  <div className="job-card__meta">
                    <h3 className="job-card__title">{job.title}</h3>
                    <p className="job-card__company">{job.company}</p>
                  </div>
                  <button className="job-card__link" title="View job">
                    <ExternalLink size={15} />
                  </button>
                </div>

                <div className="job-card__info">
                  <span className="job-info-pill">
                    <MapPin size={12} /> {job.location}
                  </span>
                  <span className="job-info-pill">
                    <DollarSign size={12} /> {job.salary}
                  </span>
                  <span className="job-info-pill job-info-pill--type">{job.type}</span>
                </div>

                <div className="job-tags">
                  {job.tags.map(tag => (
                    <span key={tag} className="badge badge-purple">{tag}</span>
                  ))}
                </div>

                <MatchBar value={job.match || 85} />

                <div className="job-card__footer">
                  <span className="job-posted">Recently Posted</span>
                  {job.applications?.some(a => a.studentId === user?._id || a.studentId === user?.id) ? (
                    <button 
                      className="btn btn-secondary btn-sm flex items-center gap-2"
                      onClick={() => navigate(`/job-chat/${job._id}/${user?._id || user?.id}`)}
                    >
                      <MessageSquare size={14} /> Open Chat
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary btn-sm" 
                      onClick={() => handleApply(job._id)}
                      disabled={applying === job._id}
                    >
                      {applying === job._id ? <Loader2 size={14} className="animate-spin" /> : 'Apply Now'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="courses-panel">
          <h2 className="section-label">
            📚 Recommended Courses
          </h2>
          <div className="courses-list">
            {COURSES.map(course => (
              <div className="course-card card" key={course.title}>
                <div className="course-card__header">
                  <span className={`badge ${course.match >= 90 ? 'badge-green' : 'badge-amber'}`}>
                    {course.match}% Match
                  </span>
                  <span className="course-level">{course.level}</span>
                </div>
                <h4 className="course-title">{course.title}</h4>
                <p className="course-provider">{course.provider} · {course.duration}</p>
                <button className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center', marginTop: 6 }}>
                  Start Course
                </button>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </main>
  );
}
