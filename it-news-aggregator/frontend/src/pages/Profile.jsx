// src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { Bookmark, Settings, LogOut, Loader2, Camera } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import api from '../services/api';
import NewsCard from '../components/ui/NewsCard';

export default function Profile() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, isAuthenticated } = useAuthStore();

  const activeTab = searchParams.get('tab') || 'bookmarks';

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  const [savedArticles, setSavedArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const [usernameInput, setUsernameInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (user) {
      setUsernameInput(user.username || '');
      setPreviewUrl(user.avatar ? `http://localhost:5000${user.avatar}` : null);
    }
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const fetchBookmarks = async () => {
      if (activeTab !== 'bookmarks') return;
      try {
        setIsLoading(true);
        const response = await api.get('/users/me'); 
        const news = response.data.data.savedNews || [];
        setSavedArticles(news);
      } catch (error) {
        console.error('Failed to fetch bookmarks:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookmarks();
  }, [activeTab]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSaveProfile = async () => {
    try {
      setIsUpdating(true);
      setNotification(null);

      const formData = new FormData();
      formData.append('username', usernameInput);
      if (selectedFile) {
        formData.append('avatar', selectedFile);
      }

      const response = await api.patch('/users/me', formData);
      useAuthStore.setState({ user: response.data.data });
      
      setNotification({ type: 'success', text: 'Profile updated successfully.' });
      
      setTimeout(() => setNotification(null), 3000);
      
    } catch (error) {
      console.error('Update error:', error);
      setNotification({ type: 'error', text: 'Failed to update profile.' });
    } finally {
      setIsUpdating(false);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-muted" size={32} />
      </div>
    );
  }

  const initial = user.username ? user.username.charAt(0).toUpperCase() : '?';

  return (
    <div className="py-8 animate-in fade-in duration-500 max-w-4xl mx-auto">
      
      {/* ШАПКА ПРОФІЛЮ */}
      <div className="flex items-center gap-6 mb-10 p-6 bg-fg/5 border border-border rounded-2xl">
        <div className="w-20 h-20 rounded-full bg-border flex items-center justify-center text-3xl font-bold text-fg shadow-inner overflow-hidden border border-border">
          {user.avatar ? (
             <img src={`http://localhost:5000${user.avatar}`} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
             initial
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{user.username}</h1>
          <p className="text-muted">{user.email}</p>
        </div>
        <button 
          onClick={logout}
          className="flex items-center gap-2 px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-lg transition-colors"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>

      {/* НАВІГАЦІЯ ВКЛАДОК */}
      <div className="flex items-center gap-6 border-b border-border mb-8">
        <button
          onClick={() => handleTabChange('bookmarks')} // <-- Змінили тут
          className={`pb-3 text-sm font-medium transition-colors relative flex items-center gap-2 ${
            activeTab === 'bookmarks' ? 'text-fg' : 'text-muted hover:text-fg'
          }`}
        >
          <Bookmark size={16} />
          Bookmarks
          {activeTab === 'bookmarks' && (
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-industrial-accent rounded-t-full" />
          )}
        </button>
        
        <button
          onClick={() => handleTabChange('settings')} // <-- Змінили тут
          className={`pb-3 text-sm font-medium transition-colors relative flex items-center gap-2 ${
            activeTab === 'settings' ? 'text-fg' : 'text-muted hover:text-fg'
          }`}
        >
          <Settings size={16} />
          Settings
          {activeTab === 'settings' && (
            <div className="absolute bottom-0 left-0 w-full h-[2px] bg-industrial-accent rounded-t-full" />
          )}
        </button>
      </div>

      {/* КОНТЕНТ */}
      <div className="min-h-[400px]">
        
        {/* Збережене */}
        {activeTab === 'bookmarks' && (
          <div>
            {isLoading ? (
              <div className="flex items-center justify-center py-20 text-muted">
                <Loader2 size={24} className="animate-spin" />
              </div>
            ) : savedArticles.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {savedArticles.map((article) => (
                  typeof article === 'object' ? (
                    <NewsCard key={article._id || article.id} article={article} />
                  ) : null
                ))}
              </div>
            ) : (
              <div className="text-center py-20 border border-dashed border-border rounded-xl">
                <Bookmark size={32} className="mx-auto text-muted mb-3 opacity-50" />
                <p className="text-fg font-medium mb-1">No saved articles yet</p>
                <p className="text-sm text-muted">News you bookmark will appear here.</p>
              </div>
            )}
          </div>
        )}

        {/* Налаштування */}
        {activeTab === 'settings' && (
          <div className="max-w-md animate-in fade-in slide-in-from-bottom-2">
            <h2 className="text-lg font-bold mb-6">Account Settings</h2>
            
            <div className="space-y-6">
              {/* Аватар */}
              <div>
                <label className="block text-xs font-mono text-muted mb-3 uppercase">Profile Picture</label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden bg-border border border-border group cursor-pointer">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl font-bold">{initial}</div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="absolute inset-0 opacity-0 cursor-pointer z-10"
                    />
                    <div className="absolute inset-0 bg-bg/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <Camera size={20} className="text-fg" />
                    </div>
                  </div>
                  <div className="text-sm text-muted">
                    <p>Click the image to upload a new one.</p>
                    <p className="text-xs">Max size: 2MB. JPG, PNG.</p>
                  </div>
                </div>
              </div>

              {/* Ім'я */}
              <div>
                <label className="block text-xs font-mono text-muted mb-1 uppercase">Username</label>
                <input 
                  type="text" 
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full px-3 py-2 bg-fg/5 border border-border rounded-lg text-fg focus:outline-none focus:border-industrial-accent focus:ring-1 focus:ring-industrial-accent transition-all"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-mono text-muted mb-1 uppercase">Email</label>
                <input 
                  type="email" 
                  value={user.email}
                  disabled
                  className="w-full px-3 py-2 bg-fg/5 border border-border rounded-lg text-muted cursor-not-allowed opacity-70"
                />
              </div>

              {/* СПОВІЩЕННЯ */}
              {notification && (
                <div className={`p-3 text-sm rounded-lg border animate-in fade-in slide-in-from-top-2 ${
                  notification.type === 'success' 
                    ? 'bg-green-500/10 border-green-500/20 text-green-500' 
                    : 'bg-red-500/10 border-red-500/20 text-red-500'
                }`}>
                  {notification.text}
                </div>
              )}

              {/* Зберегти */}
              <button 
                onClick={handleSaveProfile}
                disabled={isUpdating || (!selectedFile && usernameInput === user.username)}
                className="mt-4 px-4 py-2 bg-fg text-bg text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isUpdating && <Loader2 size={16} className="animate-spin" />}
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}