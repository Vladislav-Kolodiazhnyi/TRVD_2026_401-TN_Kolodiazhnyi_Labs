import { useState, useEffect } from 'react';
import { 
  Loader2, Trash2, ExternalLink, AlertCircle, CheckCircle, 
  Clock, AlertTriangle, Edit, X, Save, Tag, Info
} from 'lucide-react';
import api from '../../services/api';

export default function AdminNewsTab() {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const [editForm, setEditForm] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [newsToDelete, setNewsToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toast, setToast] = useState(null);
  
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const newsRes = await api.get(`/news?page=${page}&limit=${limit}`);
        const responseData = newsRes.data.data;
        setNews(Array.isArray(responseData) ? responseData : responseData?.news || []);
        setTotalPages(newsRes.data.meta?.totalPages || 1);

        if (categories.length === 0) {
          const catRes = await api.get('/categories');
          setCategories(catRes.data.data || []);
        }
      } catch (err) {
        showToast('Failed to load data from server', 'error');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [page]);

  const executeDelete = async () => {
    if (!newsToDelete) return;
    try {
      setIsDeleting(true);
      await api.delete(`/news/${newsToDelete}`);
      setNews(news.filter(item => (item._id || item.id) !== newsToDelete));
      setNewsToDelete(null);
      showToast('News article permanently deleted');
    } catch (err) {
      showToast('Failed to delete news', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleOpenEdit = (item) => {
    setEditForm({
      ...item,
      tagsString: item.tags?.join(', ') || '' 
    });
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      const id = editForm.id || editForm._id;
      
      const parsedTags = editForm.tagsString
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const updateData = {
        title: editForm.title,
        category: editForm.category?._id || editForm.category, 
        aiStatus: editForm.aiStatus,
        tags: parsedTags
      };

      const response = await api.put(`/news/${id}`, updateData);
      const updatedArticle = response.data.data;

      setNews(news.map(item => (item.id || item._id) === id ? updatedArticle : item));
      setEditForm(null);
      showToast('Changes saved successfully');
    } catch (error) {
      showToast('Failed to update news', 'error');
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const renderAIStatus = (status) => {
    switch (status) {
      case 'completed': return <span className="flex w-fit items-center gap-1 text-green-500 bg-green-500/10 px-2 py-1 rounded text-xs font-medium"><CheckCircle size={12} /> Completed</span>;
      case 'failed': return <span className="flex w-fit items-center gap-1 text-red-500 bg-red-500/10 px-2 py-1 rounded text-xs font-medium"><AlertTriangle size={12} /> Failed</span>;
      case 'pending':
      default: return <span className="flex w-fit items-center gap-1 text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded text-xs font-medium"><Clock size={12} /> Pending</span>;
    }
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 relative pb-20">
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">News Management</h1>
        <p className="text-muted text-sm mt-1">View, moderate, and edit news articles.</p>
      </div>

      {/* ТАБЛИЦЯ */}
      <div className="bg-bg border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-fg/[0.02] border-b border-border text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Title & Source</th>
                <th className="px-4 py-3 font-medium">Category & Tags</th>
                <th className="px-4 py-3 font-medium">AI Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan="4" className="px-4 py-10 text-center"><Loader2 size={24} className="animate-spin text-muted mx-auto" /></td></tr>
              ) : news.length === 0 ? (
                <tr><td colSpan="4" className="px-4 py-10 text-center text-muted">No news found.</td></tr>
              ) : (
                news.map((item) => (
                  <tr key={item._id || item.id} className="hover:bg-fg/5 transition-colors">
                    
                    <td className="px-4 py-3 max-w-[300px] truncate">
                      <div className="font-medium text-fg truncate">{item.title}</div>
                      <div className="text-xs text-muted mt-0.5">{item.source}</div>
                    </td>
                    
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1 items-start">
                        <span className="bg-fg/5 border border-border px-2 py-0.5 rounded text-xs text-muted">
                          {item.category?.name || 'Uncategorized'}
                        </span>
                        {item.tags?.length > 0 && (
                          <span className="text-[10px] text-muted max-w-[150px] truncate flex items-center gap-1">
                            {item.tags.join(', ')}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3">{renderAIStatus(item.aiStatus)}</td>
                    
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <a href={item.sourceLink} target="_blank" rel="noreferrer" className="p-1.5 text-muted hover:text-industrial-accent rounded transition-colors" title="View Original"><ExternalLink size={16} /></a>
                        <button onClick={() => handleOpenEdit(item)} className="p-1.5 text-muted hover:text-blue-500 rounded transition-colors" title="Edit News"><Edit size={16} /></button>
                        <button onClick={() => setNewsToDelete(item._id || item.id)} className="p-1.5 text-muted hover:text-red-500 rounded transition-colors" title="Delete News"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ПАГІНАЦІЯ */}
        {!isLoading && totalPages > 1 && (
          <div className="px-4 py-3 border-t border-border flex items-center justify-between bg-fg/[0.02]">
            <span className="text-xs text-muted font-mono">Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 text-xs font-medium bg-bg border border-border rounded hover:bg-fg/5 disabled:opacity-50">Prev</button>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 text-xs font-medium bg-bg border border-border rounded hover:bg-fg/5 disabled:opacity-50">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* МОДАЛКА РЕДАГУВАННЯ */}
      {editForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-bg border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-border bg-fg/[0.02]">
              <h2 className="font-bold text-lg">Edit News</h2>
              <button onClick={() => setEditForm(null)} className="p-1 text-muted hover:text-fg rounded"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleEditSave} className="p-5 space-y-5">
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">Title</label>
                <textarea 
                  value={editForm.title} 
                  onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                  className="w-full bg-fg/5 border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-industrial-accent min-h-[60px] resize-y"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">Category</label>
                  <select 
                    value={editForm.category?._id || editForm.category || ''}
                    onChange={(e) => setEditForm({...editForm, category: e.target.value})}
                    className="w-full bg-fg/5 border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-industrial-accent appearance-none"
                  >
                    <option value="" className="bg-bg text-muted">Uncategorized</option>
                    {categories.map(cat => (
                      <option key={cat._id || cat.id} value={cat._id || cat.id} className="bg-bg">{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-muted mb-1.5">AI Status</label>
                  <select 
                    value={editForm.aiStatus || 'pending'}
                    onChange={(e) => setEditForm({...editForm, aiStatus: e.target.value})}
                    className="w-full bg-fg/5 border border-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-industrial-accent appearance-none"
                  >
                    <option value="pending" className="bg-bg">Pending</option>
                    <option value="completed" className="bg-bg">Completed</option>
                    <option value="failed" className="bg-bg">Failed</option>
                  </select>
                </div>
              </div>

              {/* ПОЛЕ ДЛЯ ТЕГІВ */}
              <div>
                <label className="block text-xs font-medium text-muted mb-1.5 flex items-center gap-1">
                  Tags (comma separated)
                </label>
                <input 
                  type="text" 
                  value={editForm.tagsString} 
                  onChange={(e) => setEditForm({...editForm, tagsString: e.target.value})}
                  placeholder="e.g. AI, Google, Tech"
                  className="w-full bg-fg/5 border border-border rounded-xl px-3 py-2 text-sm font-mono focus:outline-none focus:border-industrial-accent"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t border-border mt-6">
                <button type="button" onClick={() => setEditForm(null)} className="px-4 py-2 text-sm font-medium text-muted hover:text-fg transition-colors">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-4 py-2 text-sm font-medium bg-fg text-bg rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2">
                  {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* МОДАЛКА ВИДАЛЕННЯ */}
      {newsToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-bg border border-border rounded-2xl shadow-2xl w-full max-w-[320px] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 text-red-500">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-lg font-bold mb-2">Delete News?</h3>
              <p className="text-sm text-muted">This action cannot be undone. The article will be permanently removed from the database.</p>
            </div>
            <div className="flex border-t border-border bg-fg/[0.02]">
              <button
                onClick={() => setNewsToDelete(null)}
                disabled={isDeleting}
                className="flex-1 py-3 text-sm font-medium text-fg hover:bg-fg/5 transition-colors border-r border-border disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={executeDelete}
                disabled={isDeleting}
                className="flex-1 py-3 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[200] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border ${
            toast.type === 'error' 
              ? 'bg-red-500/10 border-red-500/20 text-red-500' 
              : 'bg-bg border-border text-fg'
          }`}>
            {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} className="text-green-500" />}
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
        </div>
      )}

    </div>
  );
}