import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  BarChart3, 
  DollarSign, 
  Clock, 
  Target, 
  TrendingUp, 
  Save, 
  Wallet, 
  ArrowUpRight, 
  PieChart,
  Settings2,
  Sparkles,
  CreditCard,
  FileText as FileTextIcon
} from 'lucide-react';
import Invoicing from './Invoicing';

const FinanceReports = ({ projectId }) => {
  const [stats, setStats] = useState(null);
  const [financials, setFinancials] = useState({ budget: 0, hourlyRate: 0, currency: 'USD' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [subTab, setSubTab] = useState('overview'); // 'overview' or 'invoices'

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const fetchData = async () => {
    try {
      const [statsRes, finRes] = await Promise.all([
        api.get(`/financials/${projectId}/stats`),
        api.get(`/financials/${projectId}`)
      ]);
      setStats(statsRes.data);
      setFinancials({
        budget: finRes.data.Budget || 0,
        hourlyRate: finRes.data.HourlyRate || 0,
        currency: finRes.data.Currency || 'USD'
      });
    } catch (err) {
      console.error('Error fetching financial data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateFinancials = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post(`/financials/${projectId}`, financials);
      fetchData();
    } catch (err) {
      console.error('Error updating financials', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Compiling Data...</p>
    </div>
  );

  const progress = stats?.TotalTasks ? Math.round((stats.CompletedTasks / stats.TotalTasks) * 100) : 0;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Finance & Analytics</h2>
          <p className="text-slate-400 font-medium mt-1">Real-time tracking of project health and burn rates.</p>
        </div>
        <div className="flex items-center space-x-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest border border-blue-100">
          <Sparkles className="w-4 h-4" /> Live Tracking
        </div>
      </div>

      <div className="flex space-x-2 bg-slate-100/50 p-1.5 rounded-[1.5rem] mb-12 w-fit">
        <button 
          onClick={() => setSubTab('overview')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
            subTab === 'overview' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
          }`}
        >
          <BarChart3 className="inline-block w-4 h-4 mr-2" /> Overview
        </button>
        <button 
          onClick={() => setSubTab('invoices')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${
            subTab === 'invoices' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
          }`}
        >
          <CreditCard className="inline-block w-4 h-4 mr-2" /> Invoices
        </button>
      </div>

      {subTab === 'overview' ? (
        <>
          {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
        <div className="group bg-white p-8 rounded-[2rem] shadow-sm border border-slate-50 hover-lift relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative">
            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 mb-4">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1 block">Net Budget</span>
            <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{financials.currency} {stats?.Budget?.toLocaleString()}</div>
          </div>
        </div>

        <div className="group bg-white p-8 rounded-[2rem] shadow-sm border border-slate-50 hover-lift relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1 block">Billable Spend</span>
            <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{financials.currency} {stats?.BillableAmount?.toLocaleString()}</div>
            <div className="mt-2 flex items-center text-[10px] font-bold text-slate-400">
              <span className="text-blue-600 mr-1">{stats?.BillableHours || 0}</span> HOURS LOGGED
            </div>
          </div>
        </div>

        <div className="group bg-white p-8 rounded-[2rem] shadow-sm border border-slate-50 hover-lift relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 mb-4">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1 block">Burn Remaining</span>
            <div className={`text-3xl font-extrabold tracking-tight ${stats?.Profitability >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {financials.currency} {stats?.Profitability?.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="group bg-white p-8 rounded-[2rem] shadow-sm border border-slate-50 hover-lift relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform"></div>
          <div className="relative">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 mb-4">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1 block">Burndown progress</span>
            <div className="text-3xl font-extrabold text-slate-800 tracking-tight">{progress}%</div>
            <div className="mt-4 w-full h-1.5 bg-slate-50 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Financial Settings */}
        <div className="lg:col-span-2 bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-50">
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
              <Settings2 className="w-4 h-4" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800">Parameters</h3>
          </div>
          
          <form onSubmit={handleUpdateFinancials} className="space-y-8">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Target Budget ({financials.currency})</label>
              <input 
                type="number" 
                className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-800"
                value={financials.budget}
                onChange={e => setFinancials({...financials, budget: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Billable Hourly Rate</label>
              <input 
                type="number" 
                className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-800"
                value={financials.hourlyRate}
                onChange={e => setFinancials({...financials, hourlyRate: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Currency Locale</label>
              <select 
                className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-2xl outline-none transition-all font-bold text-slate-800 cursor-pointer"
                value={financials.currency}
                onChange={e => setFinancials({...financials, currency: e.target.value})}
              >
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="JPY">JPY - Japanese Yen</option>
              </select>
            </div>
            <button 
              type="submit"
              disabled={saving}
              className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center shadow-xl shadow-slate-100 hover:bg-slate-800 hover:scale-[1.01] transition-all active:scale-[0.99] disabled:opacity-50"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <><Save className="w-5 h-5 mr-3" /> Commit Changes</>
              )}
            </button>
          </form>
        </div>

        {/* Visualization area */}
        <div className="lg:col-span-3 bg-white p-12 rounded-[2.5rem] shadow-sm border border-slate-50 border-dashed min-h-[500px] flex flex-col items-center justify-center text-center">
          <div className="w-32 h-32 bg-slate-50 rounded-full flex items-center justify-center mb-8">
            <PieChart className="w-16 h-16 text-slate-100" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-800 mb-2">Visual Analytics</h3>
          <p className="text-slate-400 font-medium max-w-xs leading-relaxed">
            As you log more hours and mark tasks complete, AI-powered charts will visualize your efficiency trends and burn-down paths.
          </p>
          <div className="mt-10 flex space-x-3">
             <div className="w-2 h-2 bg-blue-100 rounded-full animate-bounce delay-100"></div>
             <div className="w-2 h-2 bg-blue-200 rounded-full animate-bounce delay-200"></div>
             <div className="w-2 h-2 bg-blue-300 rounded-full animate-bounce delay-300"></div>
          </div>
        </div>
      </div>
    </>
    ) : (
      <Invoicing projectId={projectId} />
    )}
  </div>
  );
};

export default FinanceReports;
