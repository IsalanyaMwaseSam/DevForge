import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { Users, Search, Filter, Mail, Phone, Calendar, Star, TrendingUp, MoreVertical, Plus } from 'lucide-react';

const MOCK_SKILLS = [
  ['Frontend', 'React', 'Tailwind'],
  ['Backend', 'Node.js', 'SQL'],
  ['UI/UX', 'Figma', 'Prototyping'],
  ['DevOps', 'CI/CD', 'AWS'],
  ['Project Management', 'Agile', 'Scrum']
];

const Team = ({ projectId }) => {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTeam();
  }, [projectId]);

  const fetchTeam = async () => {
    try {
      const res = await api.get('/auth/users');
      // enhance with mock data for the demo
      const enhancedUsers = res.data.map((user, idx) => ({
        ...user,
        role: ['Lead Developer', 'Senior Engineer', 'UI Designer', 'Product Manager', 'DevOps Engineer'][idx % 5],
        skills: MOCK_SKILLS[idx % MOCK_SKILLS.length],
        availability: Math.floor(Math.random() * 4) + 1, // 1-4 weeks
        workload: Math.floor(Math.random() * 100), // percentage
        avatarColor: ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-rose-500', 'bg-amber-500'][idx % 5]
      }));
      setTeam(enhancedUsers);
    } catch (err) {
      console.error('Error fetching team', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-purple-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Team Data...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end mb-11">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Team Central</h2>
          <p className="text-slate-400 font-medium mt-1">Manage resources, skills, and availability allocation.</p>
        </div>
        
        <button className="flex items-center px-6 py-3 bg-purple-600 text-white rounded-2xl font-bold text-sm hover:bg-purple-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-purple-200">
          <Plus className="mr-2 w-5 h-5" /> Add Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {team.map(member => (
          <div key={member.UserId} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 transition-all group relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
            
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center space-x-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-slate-200 ${member.avatarColor}`}>
                  {member.FullName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-800">{member.FullName}</h3>
                  <p className="text-sm font-bold text-purple-600">{member.role}</p>
                </div>
              </div>
              <button className="p-2 text-slate-300 hover:bg-slate-50 hover:text-slate-600 rounded-xl transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Workload</span>
                  <span className="text-xs font-bold text-slate-700">{member.workload}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      member.workload > 85 ? 'bg-rose-500' : member.workload > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${member.workload}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3">Core Skills</span>
                <div className="flex flex-wrap gap-2">
                  {member.skills.map((skill, i) => (
                    <span key={i} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold border border-slate-100 shadow-sm">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-slate-500">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span className="text-xs font-medium truncate max-w-[120px]">{member.Email}</span>
                </div>
                <div className={`flex items-center px-3 py-1 rounded-lg text-xs font-bold ${
                  member.availability > 2 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}>
                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                  Free in {member.availability}w
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Team;
