// src/components/admin/AdminUsersTab.jsx
import { useState, useEffect } from 'react';
import { 
  Loader2, Trash2, Shield, ShieldOff, 
  AlertCircle, CheckCircle, AlertTriangle, Users, Mail, Calendar 
} from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/useAuthStore';

export default function AdminUsersTab() {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const [userToDelete, setUserToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`/users?page=${page}&limit=${limit}`);
        
        const responseData = response.data.data;
        setUsers(Array.isArray(responseData) ? responseData : responseData?.users || []);
        setTotalPages(response.data.meta?.totalPages || 1);
      } catch (err) {
        showToast('Failed to load users', 'error');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, [page]);

  const toggleRole = async (targetUser) => {
    if ((targetUser._id || targetUser.id) === (currentUser._id || currentUser.id)) {
      showToast("You cannot change your own role", "error");
      return;
    }

    const id = targetUser._id || targetUser.id;
    const newRole = targetUser.role === 'admin' ? 'user' : 'admin';
    const oldRole = targetUser.role;

    setUsers(users.map(u => (u._id || u.id) === id ? { ...u, role: newRole } : u));

    try {
      await api.put(`/users/${id}/role`, { role: newRole });
      showToast(`User is now an ${newRole}`);
    } catch (err) {
      setUsers(users.map(u => (u._id || u.id) === id ? { ...u, role: oldRole } : u));
      showToast('Failed to change role', 'error');
    }
  };

  const executeDelete = async () => {
    if (!userToDelete) return;
    try {
      setIsDeleting(true);
      await api.delete(`/users/${userToDelete}`);
      setUsers(users.filter(u => (u._id || u.id) !== userToDelete));
      setUserToDelete(null);
      showToast('User permanently deleted');
    } catch (err) {
      showToast('Failed to delete user', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const isMe = (id) => id === (currentUser._id || currentUser.id);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 relative pb-20">
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
        <p className="text-muted text-sm mt-1">Manage accounts, assign admin roles, and moderate users.</p>
      </div>

      {/* ТАБЛИЦЯ */}
      <div className="bg-bg border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-fg/[0.02] border-b border-border text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr><td colSpan="5" className="px-4 py-10 text-center"><Loader2 size={24} className="animate-spin text-muted mx-auto" /></td></tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-16 text-center text-muted">
                    <Users size={32} className="mx-auto mb-3 opacity-20" />
                    <p>No users found.</p>
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const id = u._id || u.id;
                  const currentUserIsMe = isMe(id);

                  return (
                    <tr key={id} className={`hover:bg-fg/5 transition-colors ${currentUserIsMe ? 'bg-fg/[0.02]' : ''}`}>
                      
                      {/* КОРИСТУВАЧ */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-border shrink-0 flex items-center justify-center text-xs font-bold overflow-hidden">
                            {u.avatar ? (
                              <img src={`http://localhost:5000${u.avatar}`} alt={u.username} className="w-full h-full object-cover" />
                            ) : (
                              u.username?.charAt(0).toUpperCase() || '?'
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-fg flex items-center gap-2">
                              {u.username}
                              {currentUserIsMe && <span className="text-[10px] bg-industrial-accent/10 text-industrial-accent px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">You</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      
                      {/* КОНТАКТ */}
                      <td className="px-4 py-3 text-muted flex items-center gap-1.5 mt-1.5">
                        <Mail size={14} className="opacity-50" />
                        {u.email}
                      </td>

                      {/* РОЛЬ */}
                      <td className="px-4 py-3">
                        <button 
                          onClick={() => toggleRole(u)}
                          disabled={currentUserIsMe}
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                            u.role === 'admin' 
                              ? 'bg-industrial-accent/10 text-industrial-accent hover:bg-industrial-accent/20' 
                              : 'bg-fg/10 text-muted hover:bg-fg/20'
                          } ${currentUserIsMe ? 'cursor-not-allowed opacity-70' : ''}`}
                          title={currentUserIsMe ? "Cannot change your own role" : "Click to toggle role"}
                        >
                          {u.role === 'admin' ? <Shield size={12} /> : <ShieldOff size={12} />}
                          {u.role === 'admin' ? 'Admin' : 'User'}
                        </button>
                      </td>

                      {/* ДАТА РЕЄСТРАЦІЇ */}
                      <td className="px-4 py-3 text-muted text-xs font-mono flex items-center gap-1.5 mt-1.5">
                        <Calendar size={14} className="opacity-50" />
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      
                      {/* ДІЇ */}
                      <td className="px-4 py-3 text-right">
                        {!currentUserIsMe && (
                          <button 
                            onClick={() => setUserToDelete(id)} 
                            className="p-1.5 text-muted hover:text-red-500 rounded transition-colors" 
                            title="Delete User"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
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

      {/* МОДАЛКА ВИДАЛЕННЯ */}
      {userToDelete && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-bg border border-border rounded-2xl shadow-2xl w-full max-w-[320px] overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 text-red-500">
                <AlertTriangle size={24} />
              </div>
              <h3 className="text-lg font-bold mb-2">Delete User?</h3>
              <p className="text-sm text-muted">This action is permanent. All data associated with this user will be removed.</p>
            </div>
            <div className="flex border-t border-border bg-fg/[0.02]">
              <button onClick={() => setUserToDelete(null)} disabled={isDeleting} className="flex-1 py-3 text-sm font-medium text-fg hover:bg-fg/5 transition-colors border-r border-border disabled:opacity-50">Cancel</button>
              <button onClick={executeDelete} disabled={isDeleting} className="flex-1 py-3 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50">
                {isDeleting ? <Loader2 size={16} className="animate-spin" /> : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOASTS */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[200] animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border ${toast.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-bg border-border text-fg'}`}>
            {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle size={18} className="text-green-500" />}
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}