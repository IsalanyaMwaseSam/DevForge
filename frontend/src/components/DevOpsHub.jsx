import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  Terminal, 
  GitBranch, 
  Cpu, 
  Plus, 
  ExternalLink, 
  GitCommit, 
  GitPullRequest, 
  Activity,
  Github,
  Gitlab,
  ShieldCheck,
  RefreshCw,
  Search,
  ChevronDown,
  Lock,
  Globe,
  Folder,
  FileText,
  Code2,
  PlayCircle,
  Save,
  Send
} from 'lucide-react';

const DevOpsHub = ({ projectId }) => {
  const [repos, setRepos] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showConnect, setShowConnect] = useState(false);
  const [availableRepos, setAvailableRepos] = useState([]);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [repoError, setRepoError] = useState('');
  
  const [newRepo, setNewRepo] = useState({ platform: 'GitHub', repoUrl: '', repoName: '', webhookSecret: '' });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New states for real-time DevOps
  const [pipeline, setPipeline] = useState(null);
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'code'
  const [selectedRepoId, setSelectedRepoId] = useState(null);
  const [fileTree, setFileTree] = useState([]);
  const [currentPath, setCurrentPath] = useState('');
  const [selectedFileContent, setSelectedFileContent] = useState('');
  const [loadingCode, setLoadingCode] = useState(false);
  const [savingCode, setSavingCode] = useState(false);

  const [gitStatus, setGitStatus] = useState(null);
  const [commitMessage, setCommitMessage] = useState('');
  const [gitActivityLoading, setGitActivityLoading] = useState(false);
  const [isInitializingGit, setIsInitializingGit] = useState(false);

  const filteredRepos = availableRepos.filter(repo => 
    repo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    fetchDevOpsData();
  }, [projectId]);

  useEffect(() => {
    if (showConnect) {
      fetchAvailableRepos(newRepo.platform);
    }
  }, [showConnect, newRepo.platform, projectId]);

  const fetchAvailableRepos = async (platform) => {
    setLoadingRepos(true);
    setRepoError('');
    try {
      const res = await api.get(`/projects/${projectId}/integrations/repos?provider=${platform}`);
      setAvailableRepos(res.data);
      if (res.data.length > 0) {
        setNewRepo(prev => ({ ...prev, repoUrl: res.data[0].url, repoName: res.data[0].name }));
      }
    } catch (err) {
      console.error('Error fetching available repos', err);
      setRepoError(err.response?.data?.message || 'Failed to load repositories. Please check your tokens in Project Settings.');
      setAvailableRepos([]);
    } finally {
      setLoadingRepos(false);
    }
  };

  const fetchDevOpsData = async () => {
    try {
      const reposRes = await api.get(`/devops/repos/${projectId}`);
      const connectedRepos = reposRes.data || [];
      setRepos(connectedRepos);

      if (connectedRepos.length > 0) {
        const primaryRepo = connectedRepos[0].RepoId;
        setSelectedRepoId(primaryRepo);
        
        // Fetch Live Integrations
        try {
          const [activityRes, pipelineRes] = await Promise.all([
            api.get(`/projects/${projectId}/integrations/repos/${primaryRepo}/activity`),
            api.get(`/projects/${projectId}/integrations/repos/${primaryRepo}/pipeline`)
          ]);
          setActivities(activityRes.data || []);
          setPipeline(pipelineRes.data);
        } catch (err) {
          console.error("Failed to fetch live git data, falling back to local activity", err);
          const localActivityRes = await api.get(`/devops/activity/${projectId}`);
          setActivities(localActivityRes.data || []);
        }
      }
    } catch (err) {
      console.error('Error fetching DevOps data', err);
    } finally {
      setLoading(false);
    }
  };

  const loadFileTree = async (path = '') => {
    setLoadingCode(true);
    setSelectedFileContent('');
    try {
      const res = await api.get(`/projects/${projectId}/local/tree?path=${path}`);
      setFileTree(res.data);
      setCurrentPath(path);
      fetchGitStatus(); // Refresh git status when navigating tree
    } catch (err) {
      console.error('Error loading file tree', err);
    } finally {
      setLoadingCode(false);
    }
  };

  const loadFileContent = async (path) => {
    setLoadingCode(true);
    try {
      const res = await api.get(`/projects/${projectId}/local/file?path=${path}`);
      setSelectedFileContent(res.data.content);
      setCurrentPath(path);
    } catch (err) {
      console.error('Error loading file content', err);
    } finally {
      setLoadingCode(false);
    }
  };

  const saveFileContent = async () => {
    setSavingCode(true);
    try {
      await api.post(`/projects/${projectId}/local/file`, {
        path: currentPath,
        content: selectedFileContent
      });
      fetchGitStatus(); // Refresh git status to show changes
    } catch (err) {
      console.error('Error saving file', err);
    } finally {
      setSavingCode(false);
    }
  };

  const fetchGitStatus = async () => {
    try {
      const res = await api.get(`/projects/${projectId}/local/git/status`);
      setGitStatus(res.data);
    } catch (err) {
      console.error('Error fetching git status', err);
    }
  };

  const handleGitCommitAndPush = async () => {
    if (!commitMessage) return;
    setGitActivityLoading(true);
    try {
      // 1. Commit
      await api.post(`/projects/${projectId}/local/git/commit`, { message: commitMessage });
      // 2. Push
      await api.post(`/projects/${projectId}/local/git/push`);
      
      setCommitMessage('');
      fetchGitStatus();
      fetchDevOpsData(); // Refresh remote feed
    } catch (err) {
      console.error('Git execution failed', err);
    } finally {
      setGitActivityLoading(false);
    }
  };

  const initializeGitRepo = async () => {
    setIsInitializingGit(true);
    try {
      // Find the RepoUrl for the currently selected/primary repo
      const activeRepo = repos.find(r => r.RepoId === selectedRepoId);
      const payload = {};
      if (activeRepo && activeRepo.RepoUrl) {
        payload.repoUrl = activeRepo.RepoUrl;
      }
      
      await api.post(`/projects/${projectId}/local/git/init`, payload);
      fetchGitStatus();
    } catch (err) {
      console.error('Failed to initialize git repository', err);
    } finally {
      setIsInitializingGit(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'code') {
      loadFileTree('');
      fetchGitStatus();
    }
  }, [activeTab]);

  const handleConnect = async (e) => {
    e.preventDefault();
    try {
      await api.post('/devops/repos', { ...newRepo, projectId });
      setNewRepo({ platform: 'GitHub', repoUrl: '', webhookSecret: '' });
      setShowConnect(false);
      fetchDevOpsData();
    } catch (err) {
      console.error('Error connecting repo', err);
    }
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Scanning Repository Hub...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end mb-11">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">DevOps Hub</h2>
          <p className="text-slate-400 font-medium mt-1">Version control integration and deployment visibility.</p>
        </div>
        
        <button 
          onClick={() => setShowConnect(!showConnect)}
          className="flex items-center px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-slate-200"
        >
          {showConnect ? <Activity className="mr-2 w-5 h-5" /> : <Plus className="mr-2 w-5 h-5 text-blue-400" />}
          <span>{showConnect ? 'View Feed' : 'Connect Repo'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {showConnect ? (
            <div className="bg-white p-10 rounded-[2.5rem] border border-slate-50 shadow-xl shadow-slate-200/50">
              <h3 className="text-xl font-extrabold text-slate-800 mb-8">Establish Integration</h3>
              <form onSubmit={handleConnect} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                   <button 
                    type="button"
                    onClick={() => setNewRepo({...newRepo, platform: 'GitHub'})}
                    className={`flex items-center justify-center p-6 rounded-2xl border-2 transition-all ${newRepo.platform === 'GitHub' ? 'border-blue-500 bg-blue-50/50 text-blue-600' : 'border-slate-50 text-slate-400'}`}
                   >
                     <Github className="w-6 h-6 mr-3" />
                     <span className="font-bold">GitHub</span>
                   </button>
                   <button 
                    type="button"
                    onClick={() => setNewRepo({...newRepo, platform: 'GitLab'})}
                    className={`flex items-center justify-center p-6 rounded-2xl border-2 transition-all ${newRepo.platform === 'GitLab' ? 'border-orange-500 bg-orange-50/50 text-orange-600' : 'border-slate-50 text-slate-400'}`}
                   >
                     <Gitlab className="w-6 h-6 mr-3" />
                     <span className="font-bold">GitLab</span>
                   </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Select Repository</label>
                  
                  {loadingRepos ? (
                    <div className="flex items-center space-x-3 px-6 py-4 bg-slate-50 rounded-2xl">
                      <div className="w-4 h-4 border-2 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
                      <span className="text-sm font-bold text-slate-500">Syncing with {newRepo.platform}...</span>
                    </div>
                  ) : repoError ? (
                    <div className="px-6 py-4 bg-rose-50 border border-rose-100 rounded-2xl">
                      <p className="text-sm font-bold text-rose-600">{repoError}</p>
                    </div>
                  ) : availableRepos.length > 0 ? (
                    <div className="relative">
                      <div 
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent hover:border-blue-100 rounded-2xl flex items-center justify-between cursor-pointer transition-all group"
                      >
                        <div className="flex items-center space-x-3 truncate">
                          {newRepo.repoName ? (
                            <>
                              {availableRepos.find(r => r.url === newRepo.repoUrl)?.private ? (
                                <Lock className="w-4 h-4 text-slate-400 flex-shrink-0" />
                              ) : (
                                <Globe className="w-4 h-4 text-slate-400 flex-shrink-0" />
                              )}
                              <span className="font-bold text-slate-800 truncate">{newRepo.repoName}</span>
                            </>
                          ) : (
                            <span className="font-bold text-slate-400">Select a repository...</span>
                          )}
                        </div>
                        <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                      </div>

                      {isDropdownOpen && (
                        <div className="absolute z-50 w-full mt-2 bg-white rounded-2xl border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                          <div className="p-3 border-b border-slate-50">
                            <div className="relative">
                              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                              <input 
                                type="text"
                                placeholder={`Find a repository...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border-none rounded-xl text-sm font-medium text-slate-800 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                                onClick={(e) => e.stopPropagation()}
                              />
                            </div>
                          </div>
                          
                          <div className="max-h-64 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                            {filteredRepos.length > 0 ? (
                              filteredRepos.map(repo => (
                                <button
                                  key={repo.id}
                                  type="button"
                                  onClick={() => {
                                    setNewRepo({...newRepo, repoUrl: repo.url, repoName: repo.name});
                                    setIsDropdownOpen(false);
                                    setSearchQuery('');
                                  }}
                                  className={`w-full flex items-center justify-between px-3 py-3 rounded-xl hover:bg-slate-50 transition-all text-left ${newRepo.repoUrl === repo.url ? 'bg-blue-50/50' : ''}`}
                                >
                                  <div className="flex items-center space-x-3 truncate">
                                    {repo.private ? <Lock className="w-4 h-4 text-slate-400" /> : <Globe className="w-4 h-4 text-slate-400" />}
                                    <span className={`text-sm truncate ${newRepo.repoUrl === repo.url ? 'font-bold text-blue-600' : 'font-medium text-slate-700'}`}>
                                      {repo.name}
                                    </span>
                                  </div>
                                  {newRepo.repoUrl === repo.url && <ShieldCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />}
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-8 text-center text-sm font-medium text-slate-400 italic">
                                No repositories found matching "{searchQuery}"
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                     <div className="px-6 py-4 bg-slate-50 rounded-2xl">
                      <p className="text-sm font-bold text-slate-500">No repositories found.</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Webhook Secret (Optional)</label>
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    className="w-full px-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-100 outline-none font-bold text-slate-800 transition-all"
                    value={newRepo.webhookSecret}
                    onChange={(e) => setNewRepo({...newRepo, webhookSecret: e.target.value})}
                  />
                </div>

                <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-[1.5rem] font-extrabold text-sm uppercase tracking-widest hover:bg-blue-700 transition-all">
                  Secure Connection
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Tab Navigation for Feed vs Code */}
              {repos.length > 0 && (
                <div className="flex space-x-2 bg-slate-100 p-1.5 rounded-2xl w-fit">
                  <button 
                    onClick={() => setActiveTab('feed')}
                    className={`flex items-center px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'feed' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Activity className="w-4 h-4 mr-2" /> Activity Feed
                  </button>
                  <button 
                    onClick={() => setActiveTab('code')}
                    className={`flex items-center px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'code' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    <Code2 className="w-4 h-4 mr-2" /> Local Workspace
                  </button>
                </div>
              )}

              {activeTab === 'feed' ? (
                <>
                  <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {pipeline ? (
                        <>
                          <div className={`p-3 bg-white rounded-xl shadow-sm border ${pipeline.conclusion === 'success' ? 'border-emerald-100' : pipeline.conclusion === 'failure' ? 'border-rose-100' : 'border-blue-100'}`}>
                            {pipeline.conclusion === 'success' ? <ShieldCheck className="w-5 h-5 text-emerald-500" /> : <PlayCircle className="w-5 h-5 text-blue-500" />}
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Pipeline</p>
                            <p className="text-sm font-extrabold text-slate-800 flex items-center">
                              Branch: {pipeline.branch} • <span className={`ml-2 px-2 py-0.5 text-[10px] rounded uppercase ${pipeline.conclusion === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>{pipeline.status}</span>
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-3 bg-white rounded-xl shadow-sm"><Activity className="w-5 h-5 text-blue-500" /></div>
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Pipeline</p>
                            <p className="text-sm font-bold text-slate-400">No active pipelines detected</p>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex space-x-2">
                       {pipeline?.url && (
                        <a href={pipeline.url} target="_blank" rel="noreferrer" className="flex items-center px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
                          View Logs
                        </a>
                      )}
                      <button onClick={fetchDevOpsData} className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                        <RefreshCw className="w-4 h-4 text-slate-400 hover:text-blue-500 transition-colors" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest ml-2 mb-4">Live Activity Feed</h3>
                    {activities.length > 0 ? activities.map((act) => (
                      <div key={act.id || act.ActivityId} className="bg-white p-6 rounded-2xl border border-slate-50 shadow-sm hover:shadow-md transition-all flex items-center justify-between group">
                        <div className="flex items-center space-x-4">
                          <div className={`p-3 rounded-xl ${act.type === 'Commit' || act.Type === 'Commit' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                            {act.type === 'Commit' || act.Type === 'Commit' ? <GitCommit className="w-5 h-5" /> : <GitPullRequest className="w-5 h-5" />}
                          </div>
                          <div>
                            <p className="text-sm font-extrabold text-slate-800 truncate max-w-md">{act.message || act.Message}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">
                              {act.author || act.Author} • <span className="text-blue-500 font-mono tracking-tight">{act.reference || act.Reference}</span> • {new Date(act.timestamp || act.Timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        {act.url && (
                          <a href={act.url} target="_blank" rel="noreferrer" className="p-2 text-slate-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    )) : (
                      <div className="text-center py-10 bg-white rounded-[2rem] border border-slate-50 border-dashed">
                        <Activity className="w-8 h-8 text-slate-200 mx-auto mb-3" />
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">No Recent Activity</p>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                /* LOCAL WORKSPACE TAB (IDE + GIT) */
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[700px]">
                  
                  {/* IDE Toolbar */}
                  <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center space-x-2 overflow-x-auto custom-scrollbar flex-1 mr-4">
                      <button onClick={() => loadFileTree('')} className="text-xs font-bold text-blue-600 hover:text-blue-800">Workspace</button>
                      {currentPath && currentPath.split('/').map((segment, idx, arr) => (
                        <React.Fragment key={idx}>
                          <span className="text-slate-300">/</span>
                          <button 
                            onClick={() => loadFileTree(arr.slice(0, idx+1).join('/'))}
                            className="text-xs font-bold text-slate-600 hover:text-blue-600 truncate max-w-[150px]"
                          >
                            {segment}
                          </button>
                        </React.Fragment>
                      ))}
                    </div>
                    {selectedFileContent && (
                      <button 
                        onClick={saveFileContent}
                        disabled={savingCode}
                        className="flex-shrink-0 flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
                      >
                        {savingCode ? <RefreshCw className="w-3 h-3 mr-2 animate-spin" /> : <Save className="w-3 h-3 mr-2" />}
                        Save File
                      </button>
                    )}
                  </div>
                  
                  <div className="flex flex-1 overflow-hidden">
                    {/* File Tree View */}
                    <div className={`w-1/4 border-r border-slate-50 bg-white overflow-y-auto custom-scrollbar p-2 ${selectedFileContent ? 'hidden md:block' : 'w-full'}`}>
                      {loadingCode ? (
                        <div className="flex justify-center py-10"><div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div></div>
                      ) : (
                        fileTree.map(file => {
                          const isModified = gitStatus?.changes?.some(c => c.path === file.path);
                          return (
                            <button 
                              key={file.path}
                              onClick={() => file.type === 'directory' ? loadFileTree(file.path) : loadFileContent(file.path)}
                              className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 rounded-lg transition-colors text-left group"
                            >
                              <div className="flex items-center space-x-3 w-4/5">
                                {file.type === 'directory' ? <Folder className="w-4 h-4 text-slate-400 fill-slate-100 flex-shrink-0" /> : <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />}
                                <span className={`truncate ${isModified ? 'font-bold text-amber-600' : (file.type === 'directory' ? 'font-bold text-slate-800' : 'font-medium text-slate-600 group-hover:text-blue-600')}`}>
                                  {file.name}
                                </span>
                              </div>
                              {isModified && <div className="w-2 h-2 rounded-full bg-amber-500"></div>}
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Editor View */}
                    <div className={`flex-1 flex flex-col bg-[#0d1117] overflow-hidden relative ${!selectedFileContent ? 'hidden md:flex' : ''}`}>
                      {loadingCode ? (
                         <div className="absolute inset-0 flex items-center justify-center bg-[#0d1117]/80 z-10"><div className="w-8 h-8 border-4 border-slate-700 border-t-blue-500 rounded-full animate-spin"></div></div>
                      ) : selectedFileContent ? (
                        <textarea
                          value={selectedFileContent}
                          onChange={(e) => setSelectedFileContent(e.target.value)}
                          spellCheck="false"
                          className="flex-1 w-full bg-transparent text-slate-300 font-mono text-xs leading-relaxed p-6 resize-none outline-none custom-scrollbar"
                          style={{ tabSize: 2 }}
                        />
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600">
                          <Code2 className="w-12 h-12 mb-4 opacity-20" />
                          <p className="text-xs font-bold uppercase tracking-widest">Select a file to edit code</p>
                        </div>
                      )}
                    </div>

                    {/* Source Control Panel */}
                    <div className="w-1/4 bg-slate-50 border-l border-slate-100 flex flex-col h-full">
                       <div className="p-4 border-b border-slate-200">
                          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center">
                             <GitBranch className="w-4 h-4 mr-2 text-blue-500" />
                             Source Control
                          </h3>
                       </div>
                       
                       <div className="p-4 flex-1 overflow-y-auto custom-scrollbar">
                         {gitStatus ? (
                           gitStatus.isRepo === false ? (
                             <div className="flex flex-col items-center justify-center h-full text-center px-2">
                               <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                                 <GitBranch className="w-6 h-6 text-blue-500" />
                               </div>
                               <h4 className="text-sm font-extrabold text-slate-800 mb-2">Not a Git Repository</h4>
                               <p className="text-xs font-medium text-slate-500 mb-6">This folder is not currently tracked by Git. Initialize a repository to start tracking changes.</p>
                               <button 
                                 onClick={initializeGitRepo}
                                 disabled={isInitializingGit}
                                 className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all flex items-center justify-center disabled:opacity-50 shadow-md group relative overflow-hidden"
                               >
                                 <span className="relative z-10 flex items-center">
                                   {isInitializingGit ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                                   Initialize & Connect Origin
                                 </span>
                                 <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
                               </button>
                               {repos.find(r => r.RepoId === selectedRepoId)?.RepoUrl && (
                                   <p className="text-[10px] text-slate-400 mt-3 font-bold">
                                     Will auto-link to: <span className="text-blue-500 font-mono truncate block max-w-full overflow-hidden text-ellipsis">{repos.find(r => r.RepoId === selectedRepoId).RepoUrl}</span>
                                   </p>
                               )}
                             </div>
                           ) : (
                             <>
                               <div className="mb-4">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Branch</p>
                                 <p className="text-sm font-bold text-slate-800 flex items-center"><Activity className="w-3 h-3 mr-1 text-emerald-500" /> {gitStatus.currentBranch}</p>
                               </div>

                               <div className="mb-6">
                                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex justify-between items-center">
                                   Changes 
                                   <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[10px]">{gitStatus.changes.length}</span>
                                 </p>
                                 {gitStatus.changes.length > 0 ? (
                                    <div className="space-y-1">
                                      {gitStatus.changes.map(c => (
                                        <div key={c.path} className="flex justify-between items-center text-xs py-1 px-2 hover:bg-white rounded border border-transparent hover:border-slate-200 transition-all">
                                          <span className="truncate max-w-[150px] font-medium text-slate-700">{c.path.split('/').pop()}</span>
                                          <span className={`font-bold ${c.working_dir === 'M' ? 'text-amber-500' : c.working_dir === '?' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                            {c.working_dir === '?' ? 'U' : c.working_dir || c.index}
                                          </span>
                                        </div>
                                      ))}
                                    </div>
                                 ) : (
                                    <p className="text-xs text-slate-400 italic">No local changes</p>
                                 )}
                               </div>
                             </>
                           )
                         ) : (
                           <div className="flex justify-center p-4"><div className="w-4 h-4 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div></div>
                         )}
                       </div>

                       <div className="p-4 bg-white border-t border-slate-200">
                          <textarea
                            value={commitMessage}
                            onChange={(e) => setCommitMessage(e.target.value)}
                            placeholder="Commit message... #taskId"
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium resize-none outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all min-h-[60px] mb-3"
                          />
                          <button 
                            onClick={handleGitCommitAndPush}
                            disabled={!commitMessage || gitActivityLoading || !gitStatus?.changes?.length}
                            className="w-full flex items-center justify-center px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 disabled:opacity-50 transition-all shadow-md"
                          >
                            {gitActivityLoading ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                            Commit & Push
                          </button>
                       </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-50 shadow-sm">
            <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-widest mb-6 flex items-center">
              <ShieldCheck className="w-4 h-4 mr-2 text-emerald-500" />
              Connected Repos
            </h3>
            <div className="space-y-4">
              {repos.map(repo => (
                <div key={repo.RepoId} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center space-x-3 mb-2">
                    {repo.Platform === 'GitHub' ? <Github className="w-4 h-4" /> : <Gitlab className="w-4 h-4" />}
                    <span className="text-[10px] font-bold text-slate-800 uppercase tracking-widest">{repo.Platform}</span>
                  </div>
                  <p className="text-xs font-bold text-slate-500 truncate">{repo.RepoUrl}</p>
                </div>
              ))}
              {repos.length === 0 && <p className="text-xs text-slate-400 text-center py-4 italic">No repos connected</p>}
            </div>
          </div>

          <div className="bg-blue-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-blue-500/20 relative overflow-hidden">
             <div className="relative z-10">
                <h3 className="text-xs font-extrabold uppercase tracking-widest mb-4">Agentic DevOps</h3>
                <p className="text-xs text-blue-100 leading-relaxed font-medium">
                  Connect your repository to enable AI task updates from commit messages. Simply mention <span className="bg-blue-500 px-1.5 py-0.5 rounded text-white">#taskId</span> in your commits.
                </p>
             </div>
             <Terminal className="absolute -bottom-4 -right-4 w-24 h-24 text-blue-500/30 rotate-12" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DevOpsHub;
