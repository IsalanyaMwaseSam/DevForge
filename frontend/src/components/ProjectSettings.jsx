import React, { useState, useEffect } from 'react';
import { Settings, Server, Github, Gitlab, Shield, Bell, Cloud, Zap, Key, Save, AlertCircle, Folder, FolderOpen, ArrowUp, X } from 'lucide-react';

import api from '../api/apiClient';

const ProjectSettings = ({ projectId }) => {
  const [settings, setSettings] = useState({
    aiEngine: 'local', // 'local' | 'cloud'
    lifecycleModel: 'agile', // 'agile' | 'waterfall' | 'kanban'
    githubToken: '',
    gitlabToken: '',
    autoAssign: true,
    notifications: true,
    localRepoPath: ''
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [showTokens, setShowTokens] = useState(false);
  const [loading, setLoading] = useState(true);

  // Folder Picker State
  const [showFolderPicker, setShowFolderPicker] = useState(false);
  const [folderData, setFolderData] = useState({ currentPath: '', parentPath: '', directories: [] });
  const [loadingFolder, setLoadingFolder] = useState(false);

  const openFolderPicker = () => {
    fetchFolderContents(settings.localRepoPath || '');
    setShowFolderPicker(true);
  };

  const fetchFolderContents = async (pathStr = '') => {
    setLoadingFolder(true);
    try {
      const res = await api.get(`/projects/${projectId}/local/browse?path=${encodeURIComponent(pathStr)}`);
      setFolderData(res.data);
    } catch (err) {
      console.error('Error fetching folder', err);
    } finally {
      setLoadingFolder(false);
    }
  };

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get(`/projects/${projectId}/settings`);
        setSettings({
          aiEngine: res.data.AiEngine || 'local',
          lifecycleModel: res.data.LifecycleModel || 'agile',
          githubToken: res.data.GithubToken || '',
          gitlabToken: res.data.GitlabToken || '',
          autoAssign: res.data.AutoAssign !== false,
          notifications: res.data.Notifications !== false,
          localRepoPath: res.data.LocalRepoPath || ''
        });
      } catch (err) {
        console.error('Error fetching settings', err);
      } finally {
        setLoading(false);
      }
    };
    if (projectId) fetchSettings();
  }, [projectId]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put(`/projects/${projectId}/settings`, settings);
      // Optional: show a success toast here
    } catch (err) {
      console.error('Failed to save settings', err);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Loading Configuration...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto">
      <div className="flex justify-between items-end mb-11">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Management Console</h2>
          <p className="text-slate-400 font-medium mt-1">Configure project lifecycle, AI behaviors, and third-party integrations.</p>
        </div>
        
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-slate-200"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
          ) : (
            <Save className="mr-2 w-5 h-5" />
          )}
          {isSaving ? 'Saving...' : 'Save Configuration'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: AI & Core Settings */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* AI Intelligence Config */}
          <section className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 transition-all">
            <div className="flex items-center space-x-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-slate-800">AI Intelligence Engine</h3>
                <p className="text-sm text-slate-400 font-medium">Configure how AI assists with task generation and estimation.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div 
                onClick={() => setSettings({...settings, aiEngine: 'local'})}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                  settings.aiEngine === 'local' ? 'border-blue-500 bg-blue-50/30' : 'border-slate-100 bg-slate-50 hover:border-blue-200'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <Server className={`w-8 h-8 ${settings.aiEngine === 'local' ? 'text-blue-600' : 'text-slate-400'}`} />
                  {settings.aiEngine === 'local' && <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>}
                </div>
                <h4 className="font-bold text-slate-800 mb-1">Local Ollama Engine</h4>
                <p className="text-xs text-slate-500 font-medium">Zero cost. Maximum privacy. Runs entirely on your infrastructure.</p>
              </div>

              <div 
                onClick={() => setSettings({...settings, aiEngine: 'cloud'})}
                className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${
                  settings.aiEngine === 'cloud' ? 'border-purple-500 bg-purple-50/30' : 'border-slate-100 bg-slate-50 hover:border-purple-200'
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <Cloud className={`w-8 h-8 ${settings.aiEngine === 'cloud' ? 'text-purple-600' : 'text-slate-400'}`} />
                  {settings.aiEngine === 'cloud' && <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>}
                </div>
                <h4 className="font-bold text-slate-800 mb-1">Cloud Intelligence (API)</h4>
                <p className="text-xs text-slate-500 font-medium">High performance. Requires API credits. Powered by GPT-4.</p>
              </div>
            </div>
          </section>

          {/* Integration Keys */}
          <section className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-500/5 transition-all">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                  <Key className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-800">Integration Tokens</h3>
                  <p className="text-sm text-slate-400 font-medium">Link source control and CI/CD pipelines.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowTokens(!showTokens)}
                className="text-sm font-bold text-blue-600 hover:text-blue-800 transition-colors"
              >
                {showTokens ? 'Hide Tokens' : 'Reveal Tokens'}
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="flex items-center text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                  <Github className="w-4 h-4 mr-2" /> GitHub Personal Access Token
                </label>
                <input 
                  type={showTokens ? "text" : "password"}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-slate-300 rounded-2xl outline-none transition-all font-mono text-sm text-slate-800 placeholder:text-slate-300"
                  value={settings.githubToken}
                  onChange={(e) => setSettings({...settings, githubToken: e.target.value})}
                />
              </div>

              <div>
                <label className="flex items-center text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                  <Gitlab className="w-4 h-4 mr-2" /> GitLab API Token
                </label>
                <input 
                  type={showTokens ? "text" : "password"}
                  placeholder="glpat-xxxxxxxxxxxxxxxxxx"
                  className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-slate-300 rounded-2xl outline-none transition-all font-mono text-sm text-slate-800 placeholder:text-slate-300"
                  value={settings.gitlabToken}
                  onChange={(e) => setSettings({...settings, gitlabToken: e.target.value})}
                />
              </div>

              <div>
                <label className="flex items-center text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                  <Server className="w-4 h-4 mr-2" /> Local Repository Path
                </label>
                <div className="flex space-x-2">
                  <input 
                    type="text"
                    placeholder="C:\Project\MyRepo"
                    className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-slate-300 rounded-2xl outline-none transition-all font-mono text-sm text-slate-800 placeholder:text-slate-300"
                    value={settings.localRepoPath}
                    onChange={(e) => setSettings({...settings, localRepoPath: e.target.value})}
                  />
                  <button 
                    type="button"
                    onClick={openFolderPicker}
                    className="flex-shrink-0 flex items-center justify-center px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold transition-colors border border-slate-200"
                  >
                    <FolderOpen className="w-5 h-5 mr-2" /> Browse...
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 font-bold mt-2 ml-1">Absolute path to your physical project folder (e.g., C:\Projects\DevForge).</p>
              </div>
            </div>
          </section>

        </div>

        {/* Right Column: Project Behavior */}
        <div className="space-y-8">
          
          <section className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="font-extrabold text-slate-800 mb-6 flex items-center">
              <Settings className="w-5 h-5 mr-3 text-slate-400" /> Lifecycle Model
            </h3>

            <div className="space-y-3">
              {['agile', 'waterfall', 'kanban'].map(model => (
                <label key={model} className={`flex items-center p-4 rounded-2xl cursor-pointer border-2 transition-all ${
                  settings.lifecycleModel === model ? 'border-emerald-500 bg-emerald-50/30' : 'border-transparent bg-slate-50 hover:bg-slate-100'
                }`}>
                  <input 
                    type="radio" 
                    name="lifecycle" 
                    value={model}
                    checked={settings.lifecycleModel === model}
                    onChange={(e) => setSettings({...settings, lifecycleModel: e.target.value})}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                  <span className="ml-3 font-bold text-slate-700 capitalize">{model}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
            <h3 className="font-extrabold text-slate-800 mb-6 flex items-center">
              <Shield className="w-5 h-5 mr-3 text-slate-400" /> Automation
            </h3>

            <div className="space-y-6">
              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <span className="block font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Auto-Assign Tasks</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Based on workload</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.autoAssign ? 'bg-blue-500' : 'bg-slate-200'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${settings.autoAssign ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={settings.autoAssign}
                  onChange={(e) => setSettings({...settings, autoAssign: e.target.checked})}
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer group">
                <div>
                  <span className="block font-bold text-slate-700 group-hover:text-slate-900 transition-colors">Push Notifications</span>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Global project alerts</span>
                </div>
                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${settings.notifications ? 'bg-blue-500' : 'bg-slate-200'}`}>
                  <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${settings.notifications ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
                <input 
                  type="checkbox" 
                  className="hidden"
                  checked={settings.notifications}
                  onChange={(e) => setSettings({...settings, notifications: e.target.checked})}
                />
              </label>
            </div>
            
            <div className="mt-8 p-4 bg-amber-50 rounded-2xl flex items-start space-x-3 border border-amber-100">
              <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs font-medium text-amber-700 leading-relaxed">Automation policies apply globally to all team members assigned to this project.</p>
            </div>
          </section>

        </div>
      </div>

      {/* Folder Picker Modal */}
      {showFolderPicker && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col h-[600px] animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-zinc-50">
              <div>
                <h3 className="font-extrabold text-slate-800 flex items-center"><FolderOpen className="w-5 h-5 mr-2 text-blue-500" /> Select Workspace Folder</h3>
                <p className="text-xs font-medium text-slate-500 mt-1 truncate max-w-[400px]" title={folderData.currentPath}>
                  {folderData.currentPath || 'Loading...'}
                </p>
              </div>
              <button type="button" onClick={() => setShowFolderPicker(false)} className="p-2 text-slate-400 hover:text-slate-600 bg-white rounded-full shadow-sm hover:scale-105 transition-all">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 custom-scrollbar relative">
              {loadingFolder && (
                 <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10 backdrop-blur-[1px]">
                   <div className="w-8 h-8 border-4 border-slate-100 border-t-blue-500 rounded-full animate-spin"></div>
                 </div>
              )}

              <div className="space-y-1">
                {folderData.parentPath && folderData.parentPath !== folderData.currentPath && (
                  <button 
                    type="button"
                    onClick={() => fetchFolderContents(folderData.parentPath)}
                    className="w-full flex items-center p-3 hover:bg-slate-50 rounded-xl transition-all text-left group"
                  >
                    <ArrowUp className="w-5 h-5 text-slate-400 mr-3 group-hover:-translate-y-0.5 transition-transform" />
                    <span className="font-bold text-slate-600">.. (Up a Directory)</span>
                  </button>
                )}

                {folderData.directories.map(dir => (
                   <button 
                     key={dir}
                     type="button"
                     onClick={() => fetchFolderContents(`${folderData.currentPath}${folderData.currentPath.endsWith('\\') || folderData.currentPath.endsWith('/') ? '' : '/'}${dir}`)}
                     className="w-full flex items-center p-3 hover:bg-slate-50 rounded-xl transition-all text-left group border border-transparent hover:border-slate-100"
                   >
                     <Folder className="w-5 h-5 text-amber-400 fill-amber-100 mr-3 group-hover:scale-110 transition-transform" />
                     <span className="font-medium text-slate-700">{dir}</span>
                   </button>
                ))}
                
                {folderData.directories.length === 0 && !loadingFolder && (
                   <div className="text-center py-12">
                     <FolderOpen className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                     <p className="text-sm font-bold text-slate-400">Empty Directory</p>
                   </div>
                )}
              </div>
            </div>

            <div className="p-5 border-t border-slate-100 bg-zinc-50 flex justify-end space-x-3">
              <button 
                type="button"
                onClick={() => setShowFolderPicker(false)}
                className="px-6 py-2.5 rounded-xl font-bold text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button"
                disabled={loadingFolder || !folderData.currentPath}
                onClick={() => {
                  setSettings({...settings, localRepoPath: folderData.currentPath});
                  setShowFolderPicker(false);
                }}
                className="px-6 py-2.5 rounded-xl font-bold text-sm bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50 flex items-center"
              >
                <Save className="w-4 h-4 mr-2" /> Select Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectSettings;
