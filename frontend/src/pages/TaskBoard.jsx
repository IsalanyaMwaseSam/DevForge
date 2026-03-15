import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/apiClient';
import { 
  Layout, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  X, 
  Wand2, 
  LayoutDashboard, 
  Ticket as TicketIcon, 
  BarChart3, 
  Files, 
  ChevronLeft,
  Search,
  MoreVertical,
  Calendar as CalendarIcon,
  MessageSquare,
  Paperclip,
  Box,
  Zap,
  Cpu,
  Fingerprint,
  Combine,
  GitBranch,
  Terminal,
  ShieldCheck,
  Target,
  Users,
  Settings
} from 'lucide-react';
import { io } from 'socket.io-client';
import TicketList from '../components/TicketList';
import FinanceReports from '../components/FinanceReports';
import FileList from '../components/FileList';
import RequirementManager from '../components/RequirementManager';
import SprintManager from '../components/SprintManager';
import DevOpsHub from '../components/DevOpsHub';
import Team from '../components/Team';
import Schedule from '../components/Schedule';
import ProjectSettings from '../components/ProjectSettings';

const socket = io('http://localhost:5005');

const TaskBoard = () => {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('board'); // 'board', 'tickets', 'reports', 'files'
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [timeLog, setTimeLog] = useState({ hours: '', description: '', billable: true });
  const [aiRequirements, setAIRequirements] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [error, setError] = useState('');
  
  // New Task State
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'To Do',
    priority: 'Medium',
    storyPoints: 0,
    epic: '',
    bugLabel: false,
    phase: '',
    milestone: false,
  });

  const navigate = useNavigate();

  useEffect(() => {
    // Join project room
    socket.emit('join-project', projectId);

    socket.on('task-created', () => {
      // Refresh tasks
      api.get(`/tasks/${projectId}`).then(res => setTasks(res.data));
    });

    socket.on('task-status-updated', ({ taskId, status }) => {
      setTasks(prev => prev.map(t => t.TaskId === taskId ? { ...t, Status: status } : t));
    });

    return () => {
      socket.off('task-created');
      socket.off('task-status-updated');
    };
  }, [projectId]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, tasksRes] = await Promise.all([
          api.get(`/projects`),
          api.get(`/tasks/${projectId}`)
        ]);
        const currentProj = projRes.data.find(p => p.ProjectId === parseInt(projectId));
        setProject(currentProj);
        setTasks(tasksRes.data);
      } catch (err) {
        console.error('Error fetching data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [projectId]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { ...newTask, projectId: parseInt(projectId) });
      setShowTaskModal(false);
      const tasksRes = await api.get(`/tasks/${projectId}`);
      setTasks(tasksRes.data);
      setNewTask({
        title: '', description: '', status: 'To Do', priority: 'Medium',
        storyPoints: 0, epic: '', bugLabel: false, phase: '', milestone: false
      });
    } catch (err) {
      console.error('Error creating task', err);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      setTasks(tasks.map(t => t.TaskId === taskId ? { ...t, Status: newStatus } : t));
    } catch (err) {
      console.error('Error updating status', err);
    }
  };

  const handleLogTime = async (e) => {
    e.preventDefault();
    try {
      await api.post('/time', { ...timeLog, taskId: selectedTask.TaskId, hours: parseFloat(timeLog.hours) });
      setShowTimeModal(false);
      setTimeLog({ hours: '', description: '', billable: true });
      const tasksRes = await api.get(`/tasks/${projectId}`);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error('Error logging time', err);
    }
  };

  const handleAIAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const res = await api.post('/ai/analyze', { 
        requirements: aiRequirements, 
        projectType: project.ProjectTypeId,
        projectId: parseInt(projectId)
      });
      setAiSuggestions(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'AI Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddSuggestedTasks = async () => {
    try {
      await Promise.all(aiSuggestions.map(task => 
        api.post('/tasks', { ...task, projectId: parseInt(projectId) })
      ));
      setShowAIModal(false);
      setAiSuggestions([]);
      setAIRequirements('');
      const tasksRes = await api.get(`/tasks/${projectId}`);
      setTasks(tasksRes.data);
    } catch (err) {
      console.error('Error adding AI tasks', err);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50">
      <div className="w-12 h-12 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Loading Board...</p>
    </div>
  );

  const columns = ['To Do', 'In Progress', 'In Review', 'Done'];

  const renderKanban = () => (
    <div className="flex space-x-8 min-w-max pb-4 h-full">
      {columns.map(col => (
        <div key={col} className="w-80 flex flex-col group/column">
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex items-center space-x-3">
              <div className={`w-2 h-2 rounded-full ${
                col === 'Done' ? 'bg-emerald-500' : col === 'In Progress' ? 'bg-blue-500' : 'bg-slate-300'
              }`}></div>
              <h3 className="font-extrabold text-slate-800 tracking-tight flex items-center uppercase text-xs">
                {col}
                <span className="ml-2 px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[10px]">
                  {tasks.filter(t => t.Status === col).length}
                </span>
              </h3>
            </div>
            <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 opacity-0 group-hover/column:opacity-100 transition-opacity">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto pr-1 flex-1 no-scrollbar">
            {tasks.filter(t => t.Status === col).map(task => (
              <div 
                key={task.TaskId} 
                onClick={() => {
                  setSelectedTask(task);
                  // We can add a task detail view here later
                }}
                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:shadow-blue-500/5 hover:border-blue-200 transition-all group/card cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                    task.Priority === 'High' ? 'bg-rose-50 text-rose-600' : 
                    task.Priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {task.Priority}
                  </div>
                  <button className="p-1 hover:bg-slate-50 rounded-md text-slate-300 opacity-0 group-hover/card:opacity-100 transition-all">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <h4 className="font-bold text-slate-800 mb-2 leading-tight group-hover:text-blue-600 transition-colors">{task.Title}</h4>
                <p className="text-xs text-slate-400 mb-6 font-medium line-clamp-2 leading-relaxed">{task.Description}</p>
                
                {/* Meta Tags */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {project?.TypeName === 'Software Development' ? (
                    <>
                      {task.StoryPoints > 0 && (
                        <div className="flex items-center px-1.5 py-0.5 bg-slate-50 text-slate-500 rounded-md text-[9px] font-bold border border-slate-100">
                          <Box className="w-2.5 h-2.5 mr-1" /> {task.StoryPoints} PTS
                        </div>
                      )}
                      {task.Epic && (
                        <div className="flex items-center px-1.5 py-0.5 bg-purple-50 text-purple-600 rounded-md text-[9px] font-bold border border-purple-100">
                          {task.Epic}
                        </div>
                      )}
                      {task.BugLabel && (
                        <div className="px-1.5 py-0.5 bg-rose-500 text-white rounded-md text-[9px] font-bold uppercase tracking-widest animate-pulse">
                          BUG
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      {task.Phase && (
                        <div className="flex items-center px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded-md text-[9px] font-bold border border-indigo-100">
                          {task.Phase}
                        </div>
                      )}
                      {task.Milestone && (
                        <div className="flex items-center px-1.5 py-0.5 bg-amber-500 text-white rounded-md text-[9px] font-bold animate-pulse">
                          MILESTONE
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="flex justify-between items-center pt-5 border-t border-slate-50">
                  <select 
                    value={task.Status}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleStatusChange(task.TaskId, e.target.value)}
                    className="text-[10px] font-bold text-slate-400 bg-slate-50 border-none px-2 py-1 rounded-lg focus:ring-2 focus:ring-blue-100 cursor-pointer outline-none uppercase tracking-wider"
                  >
                    {columns.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  
                  <div className="flex items-center space-x-3">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTask(task);
                        setShowTimeModal(true);
                      }}
                      className="p-1.5 bg-slate-50 hover:bg-blue-50 hover:text-blue-600 text-slate-400 rounded-lg transition-all"
                      title="Log Time"
                    >
                      <Clock className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {tasks.filter(t => t.Status === col).length === 0 && (
              <div className="py-20 flex flex-col items-center justify-center opacity-40">
                <LayoutDashboard className="w-8 h-8 text-slate-200 mb-2" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No activity</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-8 py-6 sticky top-0 z-10 glass">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')} 
              className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-400"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{project?.Name}</h1>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  project?.TypeName === 'Software Development' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {project?.TypeName}
                </span>
              </div>
              <p className="text-sm text-slate-400 font-medium mt-0.5">{project?.Description}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="flex -space-x-2 mr-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                  {i}
                </div>
              ))}
              <div className="w-8 h-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white">
                +4
              </div>
            </div>
            
            <button 
              onClick={() => setShowAIModal(true)}
              className="flex items-center px-4 py-2.5 bg-purple-50 text-purple-700 rounded-xl font-bold text-sm hover:bg-purple-100 transition-all active:scale-95"
            >
              <Sparkles className="mr-2 w-4 h-4" /> AI Planner
            </button>
            <button 
              onClick={() => setShowTaskModal(true)}
              className="flex items-center px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              <Plus className="mr-2 w-5 h-5" /> Add Task
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-[1600px] mx-auto mt-8">
          <div className="flex space-x-1.5 bg-slate-100/50 p-1.5 rounded-[2rem] w-full max-w-5xl overflow-x-auto no-scrollbar">
          {[
            { id: 'board', label: 'Board', icon: Layout },
            ...(project?.ProjectTypeId === 1 ? [
              { id: 'intake', label: 'Intake', icon: Target },
              { id: 'agile', label: 'Agile', icon: Zap },
              { id: 'devops', label: 'DevOps', icon: Terminal },
            ] : []),
            { id: 'schedule', label: 'Schedule', icon: CalendarIcon },
            { id: 'team', label: 'Team', icon: Users },
            { id: 'tickets', label: 'Tickets', icon: TicketIcon },
            { id: 'reports', label: 'Reports', icon: BarChart3 },
            { id: 'files', label: 'Documents', icon: Files },
            { id: 'settings', label: 'Settings', icon: Settings },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center px-6 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
                activeTab === tab.id 
                ? 'bg-white text-slate-900 shadow-sm' 
                : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <tab.icon className={`w-4 h-4 mr-2 ${activeTab === tab.id ? 'text-blue-600' : ''}`} />
              {tab.label}
            </button>
          ))}
        </div>
        </div>
      </header>

      {/* Breadcrumbs/Filter Bar (Simulated) */}
      <div className="px-8 py-4 bg-slate-50/50 border-b border-slate-100/50">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span>Projects</span>
            <ChevronLeft className="w-3 h-3 rotate-180" />
            <span className="text-slate-800">{project?.Name}</span>
            <ChevronLeft className="w-3 h-3 rotate-180" />
            <span className="text-blue-600">{activeTab}</span>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              className="bg-white border border-slate-200 rounded-full pl-10 pr-4 py-1.5 text-xs focus:ring-2 focus:ring-blue-100 outline-none w-64 font-medium transition-all"
            />
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-x-auto p-8 bg-[#f8fafc]">
        {activeTab === 'board' && renderKanban()}
        {activeTab === 'intake' && <RequirementManager projectId={projectId} projectType={project?.ProjectTypeId} />}
        {activeTab === 'agile' && <SprintManager projectId={projectId} />}
        {activeTab === 'devops' && <DevOpsHub projectId={projectId} />}
        {activeTab === 'schedule' && <Schedule projectId={projectId} />}
        {activeTab === 'team' && <Team projectId={projectId} />}
        {activeTab === 'tickets' && <TicketList projectId={projectId} />}
        {activeTab === 'reports' && <FinanceReports projectId={projectId} />}
        {activeTab === 'files' && <FileList projectId={projectId} />}
        {activeTab === 'settings' && <ProjectSettings projectId={projectId} />}
      </main>

      {/* Modern Time Log Modal */}
      {showTimeModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-md w-full p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Log Hours</h2>
            <p className="text-sm font-medium text-slate-400 mb-8 flex items-center">
              Task: <span className="ml-2 text-blue-600 font-bold truncate max-w-[200px]">{selectedTask?.Title}</span>
            </p>
            
            <form onSubmit={handleLogTime} className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Duration (Hours)</label>
                  <input 
                    type="number" step="0.5" required
                    placeholder="e.g. 2.5"
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-800"
                    value={timeLog.hours}
                    onChange={e => setTimeLog({...timeLog, hours: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Activity Description</label>
                  <textarea 
                    placeholder="Briefly describe what you worked on..."
                    rows="3"
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-800"
                    value={timeLog.description}
                    onChange={e => setTimeLog({...timeLog, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <input 
                  type="checkbox"
                  id="billable"
                  className="w-5 h-5 rounded-md text-blue-600 border-slate-200 focus:ring-blue-500 cursor-pointer"
                  checked={timeLog.billable}
                  onChange={e => setTimeLog({...timeLog, billable: e.target.checked})}
                />
                <label htmlFor="billable" className="text-sm font-bold text-slate-700 cursor-pointer">Mark as Billable Hours</label>
              </div>

              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowTimeModal(false)}
                  className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-[2] py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Save Time Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-xl w-full p-10 max-h-[90vh] overflow-y-auto relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create New Task</h2>
              <button 
                onClick={() => setShowTaskModal(false)}
                className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-8">
              <section className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Title</label>
                  <input 
                    type="text" required
                    placeholder="e.g. Implement user authentication"
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-800"
                    value={newTask.title}
                    onChange={e => setNewTask({...newTask, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Task Description</label>
                  <textarea 
                    placeholder="Add details about this task..."
                    rows="4"
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-700"
                    value={newTask.description}
                    onChange={e => setNewTask({...newTask, description: e.target.value})}
                  />
                </div>
              </section>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Initial Priority</label>
                  <select 
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700"
                    value={newTask.priority}
                    onChange={e => setNewTask({...newTask, priority: e.target.value})}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Starting Status</label>
                  <select 
                    className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700"
                    value={newTask.status}
                    onChange={e => setNewTask({...newTask, status: e.target.value})}
                  >
                    {columns.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Conditional Form Fields */}
              <div className="pt-8 border-t border-slate-100">
                {project?.TypeName === 'Software Development' ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Story Points</label>
                        <input 
                          type="number"
                          className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700"
                          value={newTask.storyPoints}
                          onChange={e => setNewTask({...newTask, storyPoints: parseInt(e.target.value)})}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Epic / Component</label>
                        <input 
                          type="text"
                          placeholder="e.g. Core Auth"
                          className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700"
                          value={newTask.epic}
                          onChange={e => setNewTask({...newTask, epic: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-rose-50 rounded-2xl border border-rose-100">
                      <input 
                        type="checkbox"
                        id="bugLabel"
                        className="w-5 h-5 rounded-md text-rose-600 border-rose-200 focus:ring-rose-500 cursor-pointer"
                        checked={newTask.bugLabel}
                        onChange={e => setNewTask({...newTask, bugLabel: e.target.checked})}
                      />
                      <label htmlFor="bugLabel" className="text-sm font-bold text-rose-700 cursor-pointer uppercase tracking-wider">Critical Bug Fix</label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Campaign Phase</label>
                      <input 
                        type="text"
                        placeholder="e.g. Market Research, Execution"
                        className="w-full px-5 py-3.5 bg-slate-50 border-2 border-transparent focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-700"
                        value={newTask.phase}
                        onChange={e => setNewTask({...newTask, phase: e.target.value})}
                      />
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                      <input 
                        type="checkbox"
                        id="milestone"
                        className="w-5 h-5 rounded-md text-amber-600 border-amber-200 focus:ring-amber-500 cursor-pointer"
                        checked={newTask.milestone}
                        onChange={e => setNewTask({...newTask, milestone: e.target.checked})}
                      />
                      <label htmlFor="milestone" className="text-sm font-bold text-amber-700 cursor-pointer uppercase tracking-wider">Major Project Milestone</label>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex space-x-4 pt-6">
                <button 
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Assistant Modal */}
      {showAIModal && (
        <div className="fixed inset-0 bg-indigo-900/60 backdrop-blur-md flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-2xl w-full p-10 max-h-[90vh] overflow-y-auto relative border border-white/20">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600"></div>
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-extrabold flex items-center bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                <Sparkles className="mr-3 text-purple-600" /> AI Project Forge
              </h2>
              <button onClick={() => setShowAIModal(false)} className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-300">
                <X className="w-6 h-6" />
              </button>
            </div>

            {!aiSuggestions.length ? (
              <div className="space-y-8">
                <div className="bg-slate-50/50 p-6 rounded-3xl border border-slate-100 leading-relaxed font-medium text-slate-500">
                  <p>Describe your feature requirements or project goals, and I'll generate a complete list of tasks with priorities and technical focus.</p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 italic">Prompt the intelligence...</label>
                  <textarea 
                    className="w-full h-48 bg-slate-900 text-white border-none rounded-[2rem] p-8 focus:ring-4 focus:ring-blue-500/10 outline-none leading-relaxed font-medium placeholder:text-slate-600 shadow-inner"
                    placeholder="e.g. Build a secure user module with 2FA, session management, and password recovery..."
                    value={aiRequirements}
                    onChange={e => setAIRequirements(e.target.value)}
                  />
                </div>
                <button 
                  onClick={handleAIAnalyze}
                  disabled={isAnalyzing || !aiRequirements.trim()}
                  className="w-full py-5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center disabled:opacity-50 hover:shadow-2xl hover:shadow-indigo-500/30 transition-all hover:scale-[1.01]"
                >
                  {isAnalyzing ? (
                    <div className="flex items-center space-x-3">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>Analyzing Patterns...</span>
                    </div>
                  ) : (
                    <><Wand2 className="mr-3 w-5 h-5" /> Generate Intelligent Plan</>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="bg-indigo-50/50 p-6 rounded-3xl border border-indigo-100">
                  <h3 className="text-indigo-900 font-extrabold mb-1">Generated Roadmap</h3>
                  <p className="text-sm text-indigo-500 font-medium">Review and refine the tasks before committing them to the board.</p>
                </div>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 no-scrollbar">
                  {aiSuggestions.map((suggestion, idx) => (
                    <div key={idx} className="p-5 border border-slate-100 rounded-2xl bg-slate-50/50 hover:bg-white hover:shadow-md transition-all group">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-slate-800">{suggestion.title}</h4>
                        <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                          suggestion.priority === 'High' ? 'bg-rose-100 text-rose-600' : 'bg-slate-200 text-slate-600'
                        }`}>{suggestion.priority}</span>
                      </div>
                      <p className="text-xs text-slate-400 font-medium leading-relaxed">{suggestion.description}</p>
                    </div>
                  ))}
                </div>
                <div className="flex space-x-4">
                  <button 
                    onClick={() => setAiSuggestions([])}
                    className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                  >
                    Start Over
                  </button>
                  <button 
                    onClick={handleAddSuggestedTasks}
                    className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95"
                  >
                    Add All to Board
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;
