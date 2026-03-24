// src/App.jsx
import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';

import useThemeStore from './store/useThemeStore';
import useAuthStore from './store/useAuthStore';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

import Home from './pages/Home';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Admin from './pages/Admin';

function App() {
  const { theme } = useThemeStore();
  const { fetchProfile } = useAuthStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return (
    <div className="min-h-screen flex flex-col relative bg-bg text-fg transition-colors duration-300">
      
      <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

      <main className="flex-grow max-w-5xl w-full mx-auto px-4 mt-12 pb-16">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </main>

      {/* Футер тепер гарантовано в самому низу */}
      {/*<Footer />*/}

      {/* Мінімалістичний підвал */}
      <footer className="py-6 border-t border-border flex items-center justify-center">
        <p className="text-sm text-muted">
          &copy; {new Date().getFullYear()} CubIT News Aggregator.
        </p>
      </footer>
      
    </div>
  );
}

export default App;