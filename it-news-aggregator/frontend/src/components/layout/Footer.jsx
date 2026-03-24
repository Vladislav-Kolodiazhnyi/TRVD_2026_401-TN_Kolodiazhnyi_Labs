import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Twitter, Send, Globe } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const [language, setLanguage] = useState('en');

  return (
    <footer className="w-full border-t border-border bg-bg/50 backdrop-blur-sm mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        
        {/* ВЕРХНЯ ЧАСТИНА ФУТЕРА */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12 border-b border-border pb-12">
          
          {/* 1. Брендинг */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4 hover:opacity-80 transition-opacity w-fit">
              {/* <img src="/logo-dark.png" alt="CubeIT" className="h-6 w-auto hidden dark:block" /> */}
              {/* <img src="/logo-light.png" alt="CubeIT" className="h-6 w-auto block dark:hidden" /> */}
              <span className="text-xl font-bold tracking-tighter">
                Cube<span className="text-industrial-accent">IT</span>
              </span>
            </Link>
            <p className="text-muted text-sm max-w-sm leading-relaxed">
              Your intelligent hub for tech news. We use AI to curate, categorize, and deliver the most important updates directly to your feed.
            </p>
          </div>

          {/* 2. Навігація */}
          <div>
            <h3 className="font-semibold text-fg mb-4 text-sm tracking-wide uppercase">Navigation</h3>
            <ul className="space-y-3 text-sm text-muted">
              <li><Link to="/" className="hover:text-industrial-accent transition-colors">Home</Link></li>
              <li><Link to="/saved" className="hover:text-industrial-accent transition-colors">Saved News</Link></li>
              <li><a href="#" className="hover:text-industrial-accent transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-industrial-accent transition-colors">Contact</a></li>
            </ul>
          </div>

          {/* 3. Легальна інформація */}
          <div>
            <h3 className="font-semibold text-fg mb-4 text-sm tracking-wide uppercase">Legal</h3>
            <ul className="space-y-3 text-sm text-muted">
              <li><a href="#" className="hover:text-industrial-accent transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-industrial-accent transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-industrial-accent transition-colors">Cookie Policy</a></li>
            </ul>
          </div>
        </div>

        {/* НИЖНЯ ЧАСТИНА ФУТЕРА */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Копірайт */}
          <div className="text-muted text-sm flex items-center gap-2">
            <span>© {currentYear} CubeIT. All rights reserved.</span>
            <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-border"></span>
            <span className="hidden sm:inline">Powered by AI</span>
          </div>

          {/* Інтерактивний блок */}
          <div className="flex items-center gap-6">
            
            {/* ПЕРЕМИКАЧ МОВИ */}
            <div className="relative flex items-center gap-2 text-muted hover:text-fg transition-colors">
              <Globe size={16} />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-sm font-medium focus:outline-none appearance-none cursor-pointer pr-4"
                style={{ WebkitAppearance: 'none', MozAppearance: 'none' }}
              >
                <option value="en" className="bg-bg text-fg">English</option>
                <option value="uk" className="bg-bg text-fg">Українська</option>
              </select>
              {/* Кастомна стрілочка для select */}
              <div className="absolute right-0 pointer-events-none opacity-50">
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            <div className="w-px h-4 bg-border hidden sm:block"></div>

            {/* Соціальні мережі */}
            <div className="flex items-center gap-4">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="text-muted hover:text-fg transition-colors">
                <Github size={18} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-muted hover:text-fg transition-colors">
                <Twitter size={18} />
              </a>
              <a href="https://t.me" target="_blank" rel="noreferrer" className="text-muted hover:text-fg transition-colors">
                <Send size={18} />
              </a>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}