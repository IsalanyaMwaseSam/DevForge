import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  FileText, 
  Plus, 
  Calendar as CalendarIcon, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  TrendingUp,
  CreditCard,
  Download
} from 'lucide-react';

const Invoicing = ({ projectId }) => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newInvoice, setNewInvoice] = useState({ 
    amount: '', 
    dueDate: '', 
    milestoneDescription: '' 
  });

  useEffect(() => {
    fetchInvoices();
  }, [projectId]);

  const fetchInvoices = async () => {
    try {
      const res = await api.get(`/financials/${projectId}/invoices`);
      setInvoices(res.data);
    } catch (err) {
      console.error('Error fetching invoices', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/financials/${projectId}/invoices`, newInvoice);
      setNewInvoice({ amount: '', dueDate: '', milestoneDescription: '' });
      setShowForm(false);
      fetchInvoices();
    } catch (err) {
      console.error('Error generating invoice', err);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Compiling Invoices...</p>
    </div>
  );

  const totalInvoiced = invoices.reduce((sum, inv) => sum + parseFloat(inv.Amount), 0);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-11">
        <div className="lg:col-span-2">
          <div className="flex justify-between items-end mb-8 text-white bg-slate-900 p-10 rounded-[2.5rem] shadow-xl shadow-slate-200">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">Total Invoiced Amount</p>
              <h2 className="text-4xl font-extrabold tracking-tight">${totalInvoiced.toLocaleString()}</h2>
            </div>
            <button 
              onClick={() => setShowForm(!showForm)}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all"
            >
              {showForm ? <ChevronRight className="mr-2 w-5 h-5" /> : <Plus className="mr-2 w-5 h-5" />}
              <span>{showForm ? 'Back' : 'Generate Invoice'}</span>
            </button>
          </div>

          {showForm ? (
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-50 shadow-sm animate-in zoom-in-95">
              <h3 className="text-xl font-extrabold text-slate-800 mb-8">New Milestone Invoice</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Invoice Amount ($)</label>
                    <input 
                        type="number" 
                        required
                        placeholder="0.00"
                        className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all"
                        value={newInvoice.amount}
                        onChange={(e) => setNewInvoice({...newInvoice, amount: e.target.value})}
                    />
                    </div>
                    <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Due Date</label>
                    <input 
                        type="date" 
                        required
                        className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all"
                        value={newInvoice.dueDate}
                        onChange={(e) => setNewInvoice({...newInvoice, dueDate: e.target.value})}
                    />
                    </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Milestone Description</label>
                  <textarea 
                    rows="3"
                    required
                    placeholder="e.g., Completion of Phase 1: Frontend Architecture"
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-medium text-slate-800"
                    value={newInvoice.milestoneDescription}
                    onChange={(e) => setNewInvoice({...newInvoice, milestoneDescription: e.target.value})}
                  ></textarea>
                </div>

                <button type="submit" className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-extrabold text-sm uppercase tracking-widest hover:bg-slate-800 transition-all">
                  Commit Invoice
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              {invoices.map((inv) => (
                <div key={inv.InvoiceId} className="group bg-white p-8 rounded-[2rem] border border-slate-50 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all flex items-center justify-between">
                  <div className="flex items-center space-x-6">
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-800">${parseFloat(inv.Amount).toLocaleString()}</h3>
                      <p className="text-xs text-slate-400 font-medium">{inv.MilestoneDescription}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Due Date</p>
                      <p className="text-xs font-bold text-slate-800">{new Date(inv.DueDate).toLocaleDateString()}</p>
                    </div>
                    <div className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest ${
                      inv.Status === 'Paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                      {inv.Status}
                    </div>
                    <button className="p-3 bg-slate-50 rounded-xl text-slate-300 hover:bg-slate-900 hover:text-white transition-all">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {invoices.length === 0 && (
                <div className="py-24 bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center text-center">
                  <CreditCard className="w-12 h-12 text-slate-200 mb-4" />
                  <h3 className="text-lg font-extrabold text-slate-800">No invoices generated</h3>
                  <p className="text-xs text-slate-400 font-medium max-w-[200px] mt-1">Start billing your project by hitting a milestone.</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-50 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest mb-6 flex items-center">
                    <TrendingUp className="w-4 h-4 mr-2 text-blue-500" />
                    Billing Health
                </h3>
                <div className="space-y-6">
                    <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 text-center">
                        <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-1">Collection Rate</p>
                        <p className="text-3xl font-extrabold text-blue-600">84%</p>
                    </div>
                    <div className="space-y-4">
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-400">Paid Invoices</span>
                            <span className="text-slate-800">12</span>
                        </div>
                        <div className="flex justify-between text-xs font-bold">
                            <span className="text-slate-400">Overdue</span>
                            <span className="text-slate-800 text-rose-500">2</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-emerald-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-500/20">
                <h3 className="text-xs font-extrabold uppercase tracking-widest mb-4">Financial Guard</h3>
                <p className="text-xs text-emerald-100 leading-relaxed font-medium">
                   Invoices are auto-sent to client portals once a milestone is approved. Ensure attachments are included.
                </p>
                <div className="mt-6 flex items-center text-[10px] font-bold uppercase tracking-widest">
                    <ShieldCheck className="w-4 h-4 mr-2" />
                    Secure Billing Enabled
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const ShieldCheck = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
);

export default Invoicing;
