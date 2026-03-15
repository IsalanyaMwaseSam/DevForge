import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  Target, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  Search,
  Filter,
  MoreVertical,
  ChevronRight,
  FileText,
  AlertCircle
} from 'lucide-react';

const RequirementManager = ({ projectId, projectType }) => {
  const [requirements, setRequirements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newReq, setNewReq] = useState({ title: '', content: '', priority: 'Medium' });
  const [uploadFile, setUploadFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [parsingId, setParsingId] = useState(null);

  useEffect(() => {
    fetchRequirements();
  }, [projectId]);

  const fetchRequirements = async () => {
    try {
      const res = await api.get(`/requirements/${projectId}`);
      setRequirements(res.data);
    } catch (err) {
      console.error('Error fetching requirements', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsUploading(true);
      if (uploadFile) {
        const formData = new FormData();
        formData.append('document', uploadFile);
        formData.append('projectId', projectId);
        if (newReq.title) formData.append('title', newReq.title);
        if (newReq.priority) formData.append('priority', newReq.priority);
        await api.post('/requirements/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/requirements', { ...newReq, projectId });
      }
      setNewReq({ title: '', content: '', priority: 'Medium' });
      setUploadFile(null);
      setShowForm(false);
      fetchRequirements();
    } catch (err) {
      console.error('Error creating requirement', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleParse = async (req) => {
    setParsingId(req.ReqId);
    try {
      const res = await api.post('/ai/analyze', { 
        requirements: req.Content, 
        projectType 
      });
      console.log('AI Suggestions:', res.data);
      alert(`${res.data.length} tasks generated privately. Check console for now.`);
      
      await api.patch(`/requirements/${req.ReqId}`, { status: 'Approved' });
      fetchRequirements();
    } catch (err) {
      console.error('AI Parsing failed', err);
    } finally {
      setParsingId(null);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Requirements...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end mb-11">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Project Intake</h2>
          <p className="text-slate-400 font-medium mt-1">Manage client submissions and technical requirements.</p>
        </div>
        
        <button 
          onClick={() => setShowForm(!showForm)}
          className="flex items-center px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-slate-200"
        >
          {showForm ? <ChevronRight className="mr-2 w-5 h-5" /> : <Plus className="mr-2 w-5 h-5 text-blue-400" />}
          <span>{showForm ? 'Back to List' : 'Add Requirement'}</span>
        </button>
      </div>

      {showForm ? (
        <div className="max-w-3xl mx-auto bg-white p-10 rounded-[2.5rem] border border-slate-50 shadow-xl shadow-slate-200/50">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Requirement Title</label>
              <input 
                type="text" 
                required
                placeholder="e.g., User Authentication System"
                className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 placeholder:text-slate-300 transition-all"
                value={newReq.title}
                onChange={(e) => setNewReq({...newReq, title: e.target.value})}
              />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Context & Details</label>
              
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-50 relative hover:border-blue-400 hover:bg-blue-50/50 transition-all cursor-pointer overflow-hidden">
                <input 
                  type="file" 
                  accept=".pdf,.docx,.txt"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setUploadFile(file);
                      if (!newReq.title) setNewReq({...newReq, title: file.name});
                    }
                  }}
                />
                {uploadFile ? (
                  <div className="flex flex-col items-center text-center">
                    <FileText className="w-8 h-8 text-blue-500 mb-2" />
                    <span className="font-bold text-sm text-slate-700">{uploadFile.name}</span>
                    <span className="text-xs text-slate-400 mt-1 font-medium">Click to replace document</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center pointer-events-none">
                    <FileText className="w-8 h-8 text-slate-400 mb-2" />
                    <span className="font-bold text-sm text-slate-600 block">Click or Drag Document</span>
                    <span className="text-xs text-slate-400 mt-1 font-medium">Supports PDF, DOCX, TXT. Content will be automatically extracted.</span>
                  </div>
                )}
              </div>

              {!uploadFile && (
                <div className="mt-4">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="h-px bg-slate-200 flex-1"></div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">OR WRITE IT MANUALLY</span>
                    <div className="h-px bg-slate-200 flex-1"></div>
                  </div>
                  <textarea 
                    rows="6"
                    placeholder="Describe the functional requirements, constraints, and business goals..."
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-medium text-slate-800 placeholder:text-slate-300 transition-all resize-none"
                    value={newReq.content}
                    onChange={(e) => setNewReq({...newReq, content: e.target.value})}
                  ></textarea>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Priority</label>
                <select 
                  className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all appearance-none cursor-pointer"
                  value={newReq.priority}
                  onChange={(e) => setNewReq({...newReq, priority: e.target.value})}
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>

            <button disabled={isUploading} type="submit" className={`w-full py-5 text-white rounded-[1.5rem] font-extrabold text-sm uppercase tracking-widest transition-all shadow-xl shadow-blue-100 flex items-center justify-center ${isUploading ? 'bg-slate-300 shadow-none' : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.01] active:scale-[0.99] '}`}>
              {isUploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Uploading...
                </>
              ) : (
                'Submit for Approval'
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {requirements.map((req) => (
            <div key={req.ReqId} className="group bg-white p-8 rounded-[2rem] border border-slate-50 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                  req.Status === 'Approved' ? 'bg-emerald-50 text-emerald-500' : 'bg-blue-50 text-blue-500'
                }`}>
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-800">{req.Title}</h3>
                  <div className="flex items-center space-x-3 mt-1">
                    <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${
                      req.Priority === 'High' ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-500'
                    }`}>
                      {req.Priority}
                    </span>
                    <span className="text-[10px] text-slate-300 font-bold">•</span>
                    <span className="text-[10px] text-slate-400 font-bold">Created {new Date(req.CreatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl border ${
                  req.Status === 'Approved' ? 'border-emerald-100 bg-emerald-50/30 text-emerald-600' : 'border-slate-100 bg-slate-50/50 text-slate-400'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${req.Status === 'Approved' ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                  <span className="text-[10px] font-extrabold uppercase tracking-widest">{req.Status}</span>
                </div>

                <button 
                  onClick={() => handleParse(req)}
                  disabled={parsingId === req.ReqId}
                  className={`flex items-center px-5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                    parsingId === req.ReqId 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white'
                  }`}
                >
                  {parsingId === req.ReqId ? (
                    <div className="w-4 h-4 border-2 border-slate-300 border-t-white rounded-full animate-spin mr-2"></div>
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  {parsingId === req.ReqId ? 'Analyzing...' : 'Parse to Tasks'}
                </button>
              </div>
            </div>
          ))}

          {requirements.length === 0 && (
            <div className="py-32 bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center text-center">
              <div className="w-24 h-24 bg-white shadow-sm rounded-[2.5rem] flex items-center justify-center mb-8">
                <Target className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-800 mb-2">No Requirements Yet</h3>
              <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto mb-10">Start by submitting your first technical requirement or user story.</p>
              <button 
                onClick={() => setShowForm(true)}
                className="flex items-center px-8 py-4 bg-white text-slate-900 border border-slate-100 rounded-2xl font-extrabold text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-sm"
              >
                Add First Requirement
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RequirementManager;
