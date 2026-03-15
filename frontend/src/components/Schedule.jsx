import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { Calendar, ChevronLeft, ChevronRight, Clock, Target, Flag, Layers, ZoomIn } from 'lucide-react';

const Schedule = ({ projectId }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Generate a mock timeline based on tasks
  const today = new Date();
  const days = Array.from({ length: 30 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - 5 + i);
    return d;
  });

  useEffect(() => {
    fetchTasks();
  }, [projectId]);

  const fetchTasks = async () => {
    try {
      const res = await api.get(`/tasks/${projectId}`);
      
      // Enhance tasks with mock dates for Gantt visualization
      const enhancedTasks = res.data.map((task, idx) => {
        const startOffset = Math.floor(Math.random() * 10);
        const duration = Math.floor(Math.random() * 8) + 2;
        return {
          ...task,
          startDay: startOffset,
          duration: duration,
          row: idx % 8, // distribute across rows
          color: ['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-amber-500', 'bg-indigo-500'][idx % 5]
        };
      });
      
      setTasks(enhancedTasks);
    } catch (err) {
      console.error('Error fetching tasks', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Timeline...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Global Scheduler</h2>
          <p className="text-slate-400 font-medium mt-1">Project-wide timeline and Gantt visualization.</p>
        </div>
        
        <div className="flex bg-white rounded-xl shadow-sm border border-slate-100 p-1">
          <button className="px-4 py-2 bg-slate-50 text-indigo-600 font-bold text-sm rounded-lg">Month</button>
          <button className="px-4 py-2 text-slate-400 font-bold text-sm hover:text-slate-600 rounded-lg transition-colors">Quarter</button>
          <button className="px-4 py-2 text-slate-400 font-bold text-sm hover:text-slate-600 rounded-lg transition-colors">Year</button>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-indigo-500/5 overflow-hidden flex flex-col h-[600px]">
        {/* Timeline Header */}
        <div className="flex border-b border-slate-100 bg-slate-50/50">
          <div className="w-64 flex-shrink-0 p-4 border-r border-slate-100 flex items-center">
            <h3 className="font-extrabold text-slate-700 uppercase tracking-widest text-xs">Work Items</h3>
          </div>
          <div className="flex-1 overflow-x-hidden relative">
            <div className="flex absolute bottom-0 left-0">
              {days.map((day, i) => (
                <div key={i} className="w-16 flex-shrink-0 flex flex-col items-center justify-end pb-2 border-r border-slate-100/50">
                  <span className="text-[9px] font-bold text-slate-400 uppercase">{day.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <span className={`text-sm font-extrabold ${day.getDate() === today.getDate() && day.getMonth() === today.getMonth() ? 'text-indigo-600' : 'text-slate-700'}`}>
                    {day.getDate()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Timeline Body */}
        <div className="flex flex-1 overflow-y-auto overflow-x-hidden relative">
          {/* Main Grid Lines */}
          <div className="absolute inset-0 flex pl-64 pointer-events-none">
            {days.map((day, i) => (
              <div key={i} className={`w-16 flex-shrink-0 border-r border-slate-100/50 ${day.getDay() === 0 || day.getDay() === 6 ? 'bg-slate-50/30' : ''}`}></div>
            ))}
          </div>

          <div className="w-64 flex-shrink-0 border-r border-slate-100 bg-white z-10 flex flex-col">
            {tasks.slice(0, 8).map((task, i) => (
              <div key={task.TaskId} className="h-16 border-b border-slate-50 px-4 flex flex-col justify-center bg-white group hover:bg-slate-50 transition-colors cursor-pointer">
                <span className="text-xs font-bold text-slate-800 truncate block group-hover:text-indigo-600">{task.Title}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{task.Status}</span>
              </div>
            ))}
          </div>

          <div className="flex-1 relative">
            {tasks.slice(0, 8).map((task, i) => (
              <div key={task.TaskId} className="h-16 border-b border-slate-50/0 relative">
                <div 
                  className={`absolute top-2 bottom-2 rounded-xl flex items-center px-3 shadow-md shadow-slate-200/50 cursor-pointer overflow-hidden group transition-all hover:ring-2 ring-indigo-300 ring-offset-2 hover:z-20 ${task.color}`}
                  style={{
                    left: `${task.startDay * 4}rem`, // 4rem = 64px = 16 Tailwind units
                    width: `${task.duration * 4}rem`
                  }}
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <span className="text-[10px] font-bold text-white truncate relative z-10 drop-shadow-sm">{task.Title}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Schedule;
