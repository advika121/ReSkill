import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Building, MapPin, DollarSign, PlusSquare, MessageSquare, Loader2, Users } from 'lucide-react';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // New Job Form State
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', company: '', location: '', salary: '', tags: '' });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [user]);

  const fetchJobs = async () => {
    try {
      const { data } = await axios.get('/api/jobs');
      // Filter jobs belonging to this recruiter
      setJobs(data.filter(j => j.recruiterId === user?._id || j.recruiterId === user?.id));
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const token = localStorage.getItem('reskill_token');
      await axios.post('/api/jobs', {
        ...form,
        tags: form.tags.split(',').map(t => t.trim())
      }, { headers: { Authorization: `Bearer ${token}` } });
      
      setForm({ title: '', company: '', location: '', salary: '', tags: '' });
      setShowForm(false);
      fetchJobs();
    } catch (err) {
      alert('Failed to post job');
    } finally {
      setPosting(false);
    }
  };

  if (loading) return <div className="p-20 text-center opacity-50"><Loader2 className="animate-spin inline" /> Loading Dashboard...</div>;

  return (
    <div className="min-h-screen bg-[#050510] text-[#ede9ff] pt-[100px] px-6 pb-20 font-sans">
      <div className="max-w-[1000px] mx-auto">
        
        <header className="mb-12 flex justify-between items-end">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">
              <Briefcase size={14}/> Recruiter Console
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold font-display mb-2">Talent Acquisition</h1>
            <p className="text-white/40">Manage your postings, review applications, and chat with candidates.</p>
          </div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-5 py-3 rounded-xl hover:bg-emerald-500/20 transition-all font-bold text-sm">
            <PlusSquare size={16} /> {showForm ? 'Cancel' : 'Post New Job'}
          </button>
        </header>

        {showForm && (
          <form onSubmit={handlePostJob} className="bg-white/5 border border-white/10 p-6 rounded-2xl mb-12 animate-fade-down">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Briefcase size={18} className="text-emerald-400"/> Create Job Posting</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input required value={form.title} onChange={e=>setForm({...form, title: e.target.value})} placeholder="Job Title (e.g. Senior Backend Engineer)" className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-400 outline-none transition-all" />
              <input required value={form.company} onChange={e=>setForm({...form, company: e.target.value})} placeholder="Company Name" className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-400 outline-none transition-all" />
              <input required value={form.location} onChange={e=>setForm({...form, location: e.target.value})} placeholder="Location (e.g. Remote, NY)" className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-400 outline-none transition-all" />
              <input required value={form.salary} onChange={e=>setForm({...form, salary: e.target.value})} placeholder="Salary Range (e.g. $120k - $150k)" className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-400 outline-none transition-all" />
              <input required value={form.tags} onChange={e=>setForm({...form, tags: e.target.value})} placeholder="Tags (comma separated e.g. React, Node)" className="bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-400 outline-none transition-all md:col-span-2" />
            </div>
            <button disabled={posting} type="submit" className="bg-emerald-500 text-black font-bold px-6 py-3 rounded-xl hover:bg-emerald-400 transition-all disabled:opacity-50">
              {posting ? 'Posting...' : 'Publish Job'}
            </button>
          </form>
        )}

        <div className="space-y-8">
          {jobs.length === 0 ? (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-3xl opacity-50">
              <Briefcase size={40} className="mx-auto mb-4" />
              <p>No jobs posted yet. Create one to start sourcing candidates!</p>
            </div>
          ) : (
            jobs.map(job => (
              <div key={job._id} className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-white/5 bg-black/20 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">{job.title}</h3>
                    <div className="flex gap-4 text-xs font-semibold text-white/40 uppercase tracking-widest">
                      <span className="flex items-center gap-1"><Building size={12}/> {job.company}</span>
                      <span className="flex items-center gap-1"><MapPin size={12}/> {job.location}</span>
                      <span className="flex items-center gap-1 text-emerald-400/80"><DollarSign size={12}/> {job.salary}</span>
                    </div>
                  </div>
                  <div className="bg-white/5 px-4 py-2 rounded-lg flex items-center gap-2 text-sm border border-white/5">
                    <Users size={16} className="text-primary"/> {job.applications?.length || 0} Applicants
                  </div>
                </div>

                <div className="p-6">
                  {job.applications?.length === 0 ? (
                    <div className="text-sm opacity-40 text-center italic py-2">No applications yet.</div>
                  ) : (
                    <div className="space-y-3">
                      {job.applications?.map(app => (
                        <div key={app.studentId} className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 transition-colors rounded-xl border border-white/5">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
                              {app.studentName.substring(0, 2)}
                            </div>
                            <div>
                              <div className="font-bold">{app.studentName}</div>
                              <div className="text-xs text-white/40">Applied {new Date(app.appliedAt).toLocaleDateString()}</div>
                            </div>
                          </div>
                          <button 
                            onClick={() => navigate(`/job-chat/${job._id}/${app.studentId}`)}
                            className="bg-primary/20 text-primary hover:bg-primary/40 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-colors border border-primary/20"
                          >
                            <MessageSquare size={14} /> Open Chat
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        
      </div>
    </div>
  );
}
