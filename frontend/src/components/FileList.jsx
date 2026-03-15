import React, { useState, useEffect } from 'react';
import api from '../api/apiClient';
import { 
  File, 
  Upload, 
  Download, 
  Trash2, 
  FileText, 
  ImageIcon, 
  Music, 
  Video, 
  FileArchive,
  MoreVertical,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  User,
  Link as LinkIcon
} from 'lucide-react';

const FileList = ({ projectId }) => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, [projectId]);

  const fetchFiles = async () => {
    try {
      const res = await api.get(`/files/project/${projectId}`);
      setFiles(res.data);
    } catch (err) {
      console.error('Error fetching files', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('projectId', projectId);

    setUploading(true);
    try {
      await api.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      fetchFiles();
    } catch (err) {
      console.error('Error uploading file', err);
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (fileId, fileName) => {
    try {
      const res = await api.get(`/files/download/${fileId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error downloading file', err);
    }
  };

  const getFileIcon = (type) => {
    const t = type.toLowerCase();
    if (t.includes('image')) return <ImageIcon className="w-6 h-6 text-blue-500" />;
    if (t.includes('pdf')) return <FileText className="w-6 h-6 text-rose-500" />;
    if (t.includes('zip') || t.includes('archive')) return <FileArchive className="w-6 h-6 text-amber-500" />;
    if (t.includes('audio')) return <Music className="w-6 h-6 text-purple-500" />;
    if (t.includes('video')) return <Video className="w-6 h-6 text-emerald-500" />;
    return <File className="w-6 h-6 text-slate-400" />;
  };

  const getFileBadgeColor = (type) => {
    const t = type.toLowerCase();
    if (t.includes('image')) return 'bg-blue-50 text-blue-600';
    if (t.includes('pdf')) return 'bg-rose-50 text-rose-600';
    if (t.includes('zip')) return 'bg-amber-50 text-amber-600';
    return 'bg-slate-50 text-slate-500';
  };

  if (loading) return (
    <div className="py-20 flex flex-col items-center justify-center">
      <div className="w-10 h-10 border-4 border-slate-100 border-t-blue-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">Indexing Documents...</p>
    </div>
  );

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end mb-11">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Project Library</h2>
          <p className="text-slate-400 font-medium mt-1">Centralized document management and assets.</p>
        </div>
        
        <label className={`group relative flex items-center px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-slate-800 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-slate-200 cursor-pointer ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
          {uploading ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin mr-3"></div>
          ) : (
            <Plus className="mr-2 w-5 h-5 text-blue-400" />
          )}
          <span>{uploading ? 'Uploading...' : 'Upload Asset'}</span>
          <input type="file" className="hidden" onChange={handleFileUpload} disabled={uploading} />
        </label>
      </div>

      <div className="bg-slate-50/50 p-1.5 rounded-[2.5rem] mb-10 inline-flex items-center">
         <div className="px-6 py-2.5 bg-white shadow-sm rounded-2xl text-[10px] font-bold text-slate-800 uppercase tracking-widest">All Assets</div>
         <div className="px-6 py-2.5 rounded-2xl text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 cursor-pointer transition-colors">Documents</div>
         <div className="px-6 py-2.5 rounded-2xl text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 cursor-pointer transition-colors">Media</div>
         <div className="px-6 py-2.5 rounded-2xl text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 cursor-pointer transition-colors">Archives</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {files.map((file) => (
          <div key={file.FileId} className="group bg-white p-6 rounded-[2rem] border border-slate-50 shadow-sm hover:shadow-xl hover:shadow-blue-500/5 hover-lift transition-all relative overflow-hidden">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 bg-slate-50 rounded-[1.25rem] flex items-center justify-center group-hover:bg-white group-hover:shadow-inner transition-all">
                {getFileIcon(file.FileType)}
              </div>
              <button 
                onClick={() => handleDownload(file.FileId, file.FileName)}
                className="p-3 bg-slate-50 hover:bg-slate-900 text-slate-400 hover:text-white rounded-2xl transition-all shadow-sm"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-slate-800 truncate" title={file.FileName}>{file.FileName}</h3>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${getFileBadgeColor(file.FileType)}`}>
                  {file.FileType.split('/')[1] || 'FILE'}
                </span>
                <span className="text-[10px] text-slate-300 font-bold">•</span>
                <span className="text-[10px] text-slate-400 font-bold">{new Date(file.UploadedAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                  <User className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-bold text-slate-500">{file.UploaderName}</span>
              </div>
              
              {file.TaskId && (
                <div className="flex items-center text-blue-500 bg-blue-50/50 px-2 py-1 rounded-lg border border-blue-50/50" title="Linked to task">
                  <LinkIcon className="w-3 h-3" />
                </div>
              )}
            </div>
          </div>
        ))}
        
        {files.length === 0 && (
          <div className="col-span-full py-32 bg-slate-50/50 border-2 border-dashed border-slate-100 rounded-[3rem] flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 bg-white shadow-sm rounded-[2.5rem] flex items-center justify-center mb-8">
              <Plus className="w-10 h-10 text-slate-200" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 mb-2">No documents yet</h3>
            <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto mb-10">Start building your project's knowledge base by uploading your first asset.</p>
            <label className="flex items-center px-8 py-4 bg-white text-slate-900 border border-slate-100 rounded-2xl font-extrabold text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all cursor-pointer shadow-sm">
               Choose File
               <input type="file" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileList;
