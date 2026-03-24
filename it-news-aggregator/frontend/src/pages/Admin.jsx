import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  LayoutDashboard, Newspaper, FolderTree, Users, 
  Loader2, AlertCircle, Activity, BrainCircuit, AlertTriangle 
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import api from '../services/api';
import AdminNewsTab from '../components/admin/AdminNewsTab';
import AdminCategoriesTab from '../components/admin/AdminCategoriesTab';
import AdminUsersTab from '../components/admin/AdminUsersTab';

export default function Admin() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();
  
  const activeTab = searchParams.get('tab') || 'dashboard';

  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    } else if (user && user.role !== 'admin') {
      navigate('/');
    }
  }, [isAuthenticated, user, navigate]);

  useEffect(() => {
    const fetchStats = async () => {
      if (activeTab !== 'dashboard') return;
      
      try {
        setIsLoading(true);
        const response = await api.get('/admin/stats');
        setStats(response.data.data);
      } catch (err) {
        setError('Failed to load dashboard statistics.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (user?.role === 'admin') {
      fetchStats();
    }
  }, [activeTab, user]);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="py-8 animate-in fade-in duration-500 max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
      
      {/* Бокова панель */}
      <aside className="w-full md:w-64 shrink-0">
        <div className="sticky top-24 bg-bg/50 backdrop-blur-md border border-border rounded-2xl p-4 flex flex-col gap-2">
          <h2 className="text-xs font-mono text-muted mb-2 px-3 uppercase tracking-wider">Admin Panel</h2>
          
          <button
            onClick={() => handleTabChange('dashboard')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'dashboard' 
                ? 'bg-fg text-bg shadow-md' 
                : 'text-muted hover:text-fg hover:bg-fg/5'
            }`}
          >
            <LayoutDashboard size={18} />
            Overview
          </button>
          
          <button
            onClick={() => handleTabChange('news')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'news' 
                ? 'bg-fg text-bg shadow-md' 
                : 'text-muted hover:text-fg hover:bg-fg/5'
            }`}
          >
            <Newspaper size={18} />
            News
          </button>
          
          <button
            onClick={() => handleTabChange('categories')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'categories' 
                ? 'bg-fg text-bg shadow-md' 
                : 'text-muted hover:text-fg hover:bg-fg/5'
            }`}
          >
            <FolderTree size={18} />
            Categories
          </button>
          
          <button
            onClick={() => handleTabChange('users')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              activeTab === 'users' 
                ? 'bg-fg text-bg shadow-md' 
                : 'text-muted hover:text-fg hover:bg-fg/5'
            }`}
          >
            <Users size={18} />
            Users
          </button>
        </div>
      </aside>

      {/* Головна зона */}
      <main className="flex-1 min-h-[500px]">
        
        {/* Дашборд */}
        {activeTab === 'dashboard' && (
          <div className="animate-in fade-in slide-in-from-bottom-2">
            <h1 className="text-2xl font-bold tracking-tight mb-6">Dashboard Overview</h1>
            
            {isLoading ? (
              <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-muted" /></div>
            ) : error ? (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 flex items-center gap-2">
                <AlertCircle size={20} /> {error}
              </div>
            ) : stats ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Всі новини */}
                <div className="p-5 bg-fg/[0.02] border border-border rounded-2xl flex flex-col relative overflow-hidden group">
                  <div className="text-muted mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Total News</span>
                    <Newspaper size={16} />
                  </div>
                  <span className="text-3xl font-bold text-fg">{stats.news.total}</span>
                  <div className="absolute -bottom-4 -right-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Newspaper size={80} />
                  </div>
                </div>

                {/* Очікують ШІ */}
                <div className="p-5 bg-blue-500/5 border border-blue-500/10 rounded-2xl flex flex-col relative overflow-hidden group">
                  <div className="text-blue-500/70 mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Pending AI</span>
                    <BrainCircuit size={16} />
                  </div>
                  <span className="text-3xl font-bold text-blue-500">{stats.news.pending}</span>
                </div>

                {/* Помилки ШІ */}
                <div className="p-5 bg-red-500/5 border border-red-500/10 rounded-2xl flex flex-col relative overflow-hidden group">
                  <div className="text-red-500/70 mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Failed AI</span>
                    <AlertTriangle size={16} />
                  </div>
                  <span className="text-3xl font-bold text-red-500">{stats.news.failed}</span>
                </div>

                {/* Користувачі */}
                <div className="p-5 bg-fg/[0.02] border border-border rounded-2xl flex flex-col relative overflow-hidden group">
                  <div className="text-muted mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium">Total Users</span>
                    <Users size={16} />
                  </div>
                  <span className="text-3xl font-bold text-fg">{stats.users.total}</span>
                </div>

              </div>
            ) : null}
          </div>
        )}

        {/* ВКЛАДКИ */}
        {activeTab === 'news' && <AdminNewsTab />}
        {activeTab === 'categories' && <AdminCategoriesTab />}
        {activeTab === 'users' && <AdminUsersTab />}

      </main>
    </div>
  );
}