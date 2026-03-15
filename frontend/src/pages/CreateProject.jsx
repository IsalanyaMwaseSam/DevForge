import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/apiClient';
import { 
  ChevronLeft, 
  Box, 
  Rocket, 
  Briefcase, 
  CheckCircle2,
  Sparkles
} from 'lucide-react';

const CreateProject = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [projectTypeId, setProjectTypeId] = useState(1);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/projects', { name, description, projectTypeId });
      navigate('/');
    } catch (err) {
      console.error('Error creating project', err);
    } finally {
      setLoading(false);
    }
  };

  const projectTypes = [
    { id: 1, name: 'Software Development', icon: Rocket, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100', desc: 'Agile Kanban, Story Points, Epics & Bug Tracking.' },
    { id: 2, name: 'Business Campaign', icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100', desc: 'Milestones, Phases, and Performance Reporting.' },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col items-center justify-center p-6 text-slate-900">
      <div className="w-full max-w-2xl">
        <Link 
          to="/" 
          className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-blue-600 transition-colors mb-8 group"
        >
          <ChevronLeft className="mr-2 w-5 h-5 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </Link>

        <div className="bg-white rounded-[2.5rem] shadow-2xl shadow-blue-500/5 p-12 border border-slate-50 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
          
          <header className="mb-12">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                <Box className="w-7 h-7" />
              </div>
              <h1 className="text-4xl font-extrabold tracking-tight">New Project</h1>
            </div>
            <p className="text-slate-400 font-medium text-lg leading-relaxed">Define the parameters of your next big initiative.</p>
          </header>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Project Title</label>
                <input 
                  type="text" required
                  placeholder="e.g. NextGen Web Portal"
                  className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-[1.5rem] outline-none transition-all font-bold text-slate-800 text-lg placeholder:text-slate-300"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Summary & Goals</label>
                <textarea 
                  placeholder="Briefly describe the objective of this project..."
                  rows="4"
                  className="w-full px-6 py-5 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-[1.5rem] outline-none transition-all font-medium text-slate-700 leading-relaxed placeholder:text-slate-300"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Select Framework</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projectTypes.map((type) => (
                    <div 
                      key={type.id}
                      onClick={() => setProjectTypeId(type.id)}
                      className={`relative p-6 rounded-[2rem] border-2 cursor-pointer transition-all ${
                        projectTypeId === type.id 
                        ? `${type.border} ${type.bg} scale-[1.02] shadow-xl shadow-blue-500/5` 
                        : 'border-slate-50 bg-slate-50/30 hover:bg-slate-50'
                      }`}
                    >
                      {projectTypeId === type.id && (
                        <CheckCircle2 className={`absolute top-4 right-4 w-6 h-6 ${type.color}`} />
                      )}
                      <type.icon className={`w-10 h-10 mb-4 ${type.color}`} />
                      <h3 className="font-extrabold text-slate-800 mb-1">{type.name}</h3>
                      <p className="text-[11px] font-medium text-slate-400 leading-relaxed">{type.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-6 bg-slate-900 text-white rounded-[1.5rem] font-bold text-lg shadow-xl shadow-slate-200 hover:bg-slate-800 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 flex items-center justify-center space-x-3"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-blue-400" />
                  <span>Forge Project</span>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateProject;
