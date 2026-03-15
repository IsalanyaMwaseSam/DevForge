import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/apiClient';
import useAuthStore from '../store/authStore';
import {
  Plus,
  Layout,
  LogOut,
  Box,
  Settings,
  Users as UsersIcon,
  Calendar,
  ChevronRight,
  Sparkles,
  Map
} from 'lucide-react';
import GuidedWalkthrough from '../components/GuidedWalkthrough';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data);
      } catch (err) {
        console.error('Error fetching projects', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-gray-100 flex flex-col fixed h-screen z-10">
        <div className="p-8">
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200 group-hover:scale-110 transition-transform">
              <Box className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">DevForge<span className="text-blue-600">PM</span></span>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1.5 mt-4">
          <Link to="/" className="flex items-center space-x-3 px-4 py-3 text-sm font-semibold text-blue-600 bg-blue-50/50 rounded-xl transition-all">
            <Layout className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
        </nav>

        <div className="p-6 border-t border-slate-50">
          <div className="bg-slate-50/50 rounded-2xl p-4 mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
                {user?.fullName?.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{user?.fullName}</p>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Administrator</p>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 text-sm font-semibold text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all group"
          >
            <LogOut className="w-5 h-5 mr-3 group-hover:-translate-x-1 transition-transform" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 p-10 max-w-7xl">
        <header className="flex justify-between items-end mb-12">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <div className="h-1 w-8 bg-blue-600 rounded-full"></div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-[0.2em]">Project Hub</span>
            </div>
            <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">Your Projects</h1>
            <p className="text-slate-400 mt-2 font-medium">Monitoring {projects.length} active initiatives</p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={() => setShowTour(true)}
              className="flex items-center px-6 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 hover:shadow-lg hover:-translate-y-0.5 transition-all shadow-sm"
            >
              <Map className="mr-2 w-5 h-5 text-indigo-500" /> Platform Tour
            </button>
            <Link
              to="/projects/new"
              className="flex items-center px-6 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-blue-100"
            >
              <Plus className="mr-2 w-5 h-5" /> New Project
            </Link>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-col justify-center items-center h-[50vh]">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-50 border-t-blue-600 rounded-full animate-spin"></div>
              <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-600 w-6 h-6" />
            </div>
            <p className="mt-4 text-slate-400 font-bold animate-pulse uppercase tracking-widest text-xs">Forging your workspace...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 px-8">
            <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8">
              <Box className="w-12 h-12 text-slate-200" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-800 mb-3">Quiet in here...</h3>
            <p className="text-slate-400 mb-10 max-w-sm mx-auto font-medium">Start your journey by creating a high-performance project for your team.</p>
            <Link
              to="/projects/new"
              className="inline-flex items-center px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
            >
              <Plus className="mr-2 w-5 h-5" /> Create First Project
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {projects.map((project) => (
              <div
                key={project.ProjectId}
                onClick={() => navigate(`/project/${project.ProjectId}`)}
                className="group relative bg-white p-2 rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-blue-500/5 transition-all cursor-pointer border border-slate-50"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${project.TypeName === 'Software Development'
                        ? 'bg-blue-50 text-blue-600 border border-blue-100'
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                      }`}>
                      {project.TypeName}
                    </div>
                    <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 group-hover:text-blue-500 group-hover:bg-blue-50 transition-colors">
                      <Layout className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-2xl font-extrabold text-slate-800 mb-3 group-hover:text-blue-600 transition-colors">{project.Name}</h3>
                  <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8 line-clamp-2">
                    {project.Description || "No description provided for this project."}
                  </p>

                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                          {i}
                        </div>
                      ))}
                    </div>
                    <div className="flex items-center text-xs font-bold text-slate-300 group-hover:text-blue-600 transition-colors">
                      VIEW PROJECT <ChevronRight className="ml-1 w-4 h-4 translate-x-0 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <GuidedWalkthrough isOpen={showTour} onClose={() => setShowTour(false)} />
    </div>
  );
};

export default Dashboard;
