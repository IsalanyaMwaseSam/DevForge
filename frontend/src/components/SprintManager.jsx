import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  Zap, 
  Plus, 
  Calendar as CalendarIcon, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  MoreVertical,
  Flag,
  Target,
  BarChart2
} from 'lucide-react';

const SprintManager = ({ projectId }) => {
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newSprint, setNewSprint] = useState({ 
    name: '', 
    startDate: '', 
    endDate: '', 
    goal: '' 
  });

  useEffect(() => {
    fetchSprints();
  }, [projectId]);

  const fetchSprints = async () => {
    try {
      const res = await api.get(`/sprints/${projectId}`);
      setSprints(res.data);
    } catch (err) {
      console.error('Error fetching sprints', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sprints', { ...newSprint, projectId });
      setNewSprint({ name: '', startDate: '', endDate: '', goal: '' });
      setShowForm(false);
      fetchSprints();
    } catch (err) {
      console.error('Error creating sprint', err);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Hydrating Agile Data...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end mb-11">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Agile Sprints</h2>
          <p className="text-slate-400 font-medium mt-1">Iterative delivery cycles and performance tracking.</p>
        </div>
        
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-slate-200"
        >
          {showForm ? <ChevronRight className="mr-2 w-5 h-5" /> : <Plus className="mr-2 w-5 h-5 text-blue-400" />}
          <span>{showForm ? 'Cancel' : 'Plan Sprint'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {showForm && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-blue-100 shadow-xl shadow-blue-500/5 mb-8 animate-in slide-in-from-top-4">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Sprint Name</label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g., Sprint 1: Foundation"
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all"
                    value={newSprint.name}
                    onChange={(e) => setNewSprint({...newSprint, name: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                    <input 
                      type="date" 
                      required
                      className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all"
                      value={newSprint.startDate}
                      onChange={(e) => setNewSprint({...newSprint, startDate: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                    <input 
                      type="date" 
                      required
                      className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all"
                      value={newSprint.endDate}
                      onChange={(e) => setNewSprint({...newSprint, endDate: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Sprint Goal</label>
                  <textarea 
                    rows="3"
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-medium text-slate-800"
                    placeholder="What do we want to achieve in this cycle?"
                    value={newSprint.goal}
                    onChange={(e) => setNewSprint({...newSprint, goal: e.target.value})}
                  ></textarea>
                </div>

                <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-extrabold text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
                  Initialize Sprint
                </button>
              </form>
            </div>
          )}

          <div className="space-y-4">
            {sprints.map((sprint) => (
              <div key={sprint.SprintId} className="group bg-white p-8 rounded-[2rem] border border-slate-50 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      sprint.Status === 'Active' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'
                    }`}>
                      <Zap className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-800">{sprint.Name}</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        {new Date(sprint.StartDate).toLocaleDateString()} — {new Date(sprint.EndDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest ${
                    sprint.Status === 'Active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-400'
                  }`}>
                    {sprint.Status}
                  </div>
                </div>
                
                {sprint.Goal && (
                  <div className="bg-slate-50 p-4 rounded-xl mb-6">
                    <p className="text-xs text-slate-500 font-medium italic">"{sprint.Goal}"</p>
                  </div>
                )}

                <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                  <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200"></div>
                    ))}
                    <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">+5</div>
                  </div>
                  
                  <button className="text-[10px] font-extrabold text-blue-600 uppercase tracking-widest hover:underline">
                    Manage Backlog
                  </button>
                </div>
              </div>
            ))}

            {sprints.length === 0 && (
              <div className="py-20 bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center text-center">
                <Zap className="w-12 h-12 text-slate-200 mb-4" />
                <h3 className="text-lg font-extrabold text-slate-800">No active sprints</h3>
                <p className="text-xs text-slate-400 font-medium max-w-[200px] mt-1">Plan your first sprint cycle to track progress.</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-50 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest mb-6 flex items-center">
              <BarChart2 className="w-4 h-4 mr-2 text-blue-500" />
              Velocity Insight
            </h3>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-slate-400">Avg. Throughput</span>
                  <span className="text-slate-800">24pts / cycle</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[65%]" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Total Capacity</p>
                  <p className="text-xl font-extrabold text-slate-800">120h</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Focus Zone</p>
                  <p className="text-xl font-extrabold text-emerald-500">92%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white">
            <h3 className="text-xs font-extrabold uppercase tracking-widest mb-4">Sprint Tips</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Keep your sprints between 1-2 weeks for maximum agility. Ensure every task has story points for accurate velocity tracking.
            </p>
            <button className="mt-6 text-[10px] font-bold text-blue-400 uppercase tracking-widest hover:text-blue-300 transition-colors">
              Agile Guide →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SprintManager;
