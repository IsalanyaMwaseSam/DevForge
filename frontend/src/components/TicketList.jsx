import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  Ticket as TicketIcon, 
  Plus, 
  Tag, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  MoreVertical,
  X,
  User,
  Calendar,
  MessageSquare
} from 'lucide-react';

const TicketList = ({ projectId }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 'Medium' });

  useEffect(() => {
    fetchTickets();
  }, [projectId]);

  const fetchTickets = async () => {
    try {
      const res = await api.get(`/tickets/${projectId}`);
      setTickets(res.data);
    } catch (err) {
      console.error('Error fetching tickets', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tickets', { ...newTicket, projectId: parseInt(projectId) });
      setShowModal(false);
      setNewTicket({ title: '', description: '', priority: 'Medium' });
      fetchTickets();
    } catch (err) {
      console.error('Error creating ticket', err);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-orange-500 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Tickets...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Support Tickets</h2>
          <p className="text-slate-400 font-medium mt-1">Manage technical debt and user-reported issues.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center px-6 py-3 bg-orange-500 text-white rounded-2xl font-bold text-sm hover:bg-orange-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-orange-100"
        >
          <Plus className="mr-2 w-5 h-5" /> New Ticket
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-50 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-50 bg-slate-50/30">
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Context & Issue</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Status</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Urgency</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Originator</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Timeline</th>
              <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {tickets.map((ticket) => (
              <tr key={ticket.TicketId} className="group hover:bg-slate-50/50 transition-colors">
                <td className="px-8 py-6 max-w-sm">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-800 group-hover:text-orange-600 transition-colors mb-1">{ticket.Title}</span>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed line-clamp-1">{ticket.Description}</p>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center">
                    <div className={`w-1.5 h-1.5 rounded-full mr-2 ${ticket.Status === 'Open' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                      ticket.Status === 'Open' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {ticket.Status}
                    </span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                    ticket.Priority === 'High' || ticket.Priority === 'Urgent' ? 'bg-rose-50 text-rose-600' : 
                    ticket.Priority === 'Medium' ? 'bg-amber-50 text-amber-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    {ticket.Priority}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <div className="flex items-center space-x-2">
                    <div className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-bold text-slate-600">{ticket.CreatorName}</span>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex flex-col">
                    <div className="flex items-center text-[10px] font-bold text-slate-400 uppercase mb-1">
                      <Clock className="w-3 h-3 mr-1" /> Reported
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                      {new Date(ticket.CreatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <button className="p-2 hover:bg-white rounded-xl text-slate-300 hover:text-slate-600 transition-all shadow-sm opacity-0 group-hover:opacity-100">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {tickets.length === 0 && (
              <tr>
                <td colSpan="6" className="px-8 py-24 text-center">
                  <div className="flex flex-col items-center">
                    <div className="w-20 h-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6">
                      <TicketIcon className="w-10 h-10 text-slate-200" />
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-800 mb-2">Zero technical debt?</h3>
                    <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto">No tickets found. Your project is currently trending towards perfection.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-xl w-full p-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-orange-500"></div>
            <div className="flex justify-between items-center mb-10">
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Report Issue</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-slate-50 rounded-xl transition-colors text-slate-300"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-8">
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Short Summary</label>
                  <input 
                    type="text" required
                    placeholder="e.g. Broken CSS on mobile view"
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-800 text-lg placeholder:text-slate-300"
                    value={newTicket.title}
                    onChange={e => setNewTicket({...newTicket, title: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Root Cause / Steps to Reproduce</label>
                  <textarea 
                    placeholder="Describe the issue in detail..."
                    rows="4"
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-orange-500 focus:bg-white rounded-2xl outline-none transition-all font-medium text-slate-700 leading-relaxed placeholder:text-slate-300"
                    value={newTicket.description}
                    onChange={e => setNewTicket({...newTicket, description: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Severity Level</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['Low', 'Medium', 'High', 'Urgent'].map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setNewTicket({...newTicket, priority: p})}
                        className={`px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border-2 ${
                          newTicket.priority === p 
                          ? 'border-orange-500 bg-orange-50 text-orange-600' 
                          : 'border-slate-50 bg-white text-slate-400 hover:bg-slate-50'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex space-x-4 pt-6">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-4 text-slate-400 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl shadow-slate-200 hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Publish Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketList;
