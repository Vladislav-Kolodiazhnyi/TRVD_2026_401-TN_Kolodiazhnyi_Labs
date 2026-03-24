import { Link } from 'react-router-dom';
import { X, Bookmark, LogOut } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

export default function MobileMenu({ isOpen, onClose }) {
  const { isAuthenticated, user, logout } = useAuthStore();

  return (
    <div
      className={`fixed inset-0 z-[100] bg-bg/95 backdrop-blur-2xl flex flex-col transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`}
    >
      {/* Шапка меню */}
      <div className="flex items-center justify-between px-6 py-6 border-b border-border/50">
        <span className="text-xl font-bold tracking-tighter">
          Cube<span className="text-industrial-accent">IT</span>
        </span>
        <button onClick={onClose} className="p-2 text-muted hover:text-fg rounded-full bg-fg/5">
          <X size={20} />
        </button>
      </div>

      {/* Основна навігація з великою типографікою */}
      <nav className="flex flex-col gap-6 p-8 mt-4 overflow-y-auto">
        <Link 
          to="/" 
          onClick={onClose} 
          className="text-4xl font-extrabold tracking-tighter hover:text-industrial-accent transition-colors"
        >
          Home
        </Link>

        <div className="h-px w-full bg-border/50 my-4" />

        {/* Блок авторизації */}
        {isAuthenticated ? (
          <div className="flex flex-col gap-6">
            {/* Інформація про юзера */}
            <div className="flex items-center gap-4 mb-2">
              <div className="w-14 h-14 rounded-full bg-border flex items-center justify-center text-2xl font-medium">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xl font-bold">{user?.username}</p>
                <p className="text-sm text-muted">{user?.email}</p>
              </div>
            </div>

            <Link 
              to="/profile" 
              onClick={onClose} 
              className="flex items-center gap-4 text-2xl font-bold tracking-tighter text-muted hover:text-fg transition-colors"
            >
              <Bookmark size={28} />
              Bookmarks
            </Link>

            <button 
              onClick={() => { logout(); onClose(); }}
              className="flex items-center gap-4 text-2xl font-bold tracking-tighter text-red-500 hover:text-red-400 transition-colors text-left mt-4"
            >
              <LogOut size={28} />
              Log out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 mt-2">
            <Link 
              to="/login" 
              onClick={onClose} 
              className="text-3xl font-bold tracking-tighter text-muted hover:text-fg transition-colors"
            >
              Log in
            </Link>
            <Link 
              to="/register"
              onClick={onClose} 
              className="w-full text-center text-xl font-bold bg-fg text-bg py-5 rounded-2xl hover:opacity-90 transition-opacity mt-4"
            >
              Sign up
            </Link>
          </div>
        )}
      </nav>
    </div>
  );
}