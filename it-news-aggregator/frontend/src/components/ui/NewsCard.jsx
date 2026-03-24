import { useState, useEffect } from 'react';
import { Heart, Bookmark, MessageSquare, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/useAuthStore';
import api from '../../services/api';
import CommentsDrawer from './CommentsDrawer';

export default function NewsCard({ article }) {
  const navigate = useNavigate();
  const { isAuthenticated, user, fetchProfile } = useAuthStore();

  const [likesCount, setLikesCount] = useState(article.likes?.length || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentsCount, setCommentsCount] = useState(article.commentsCount || 0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      const userId = user.id || user._id;

      if (article.likes && Array.isArray(article.likes)) {
        const hasLiked = article.likes.some(like => 
          like === userId || (like._id && like._id === userId)
        );
        setIsLiked(hasLiked);
      } else {
        setIsLiked(false);
      }

      const savedNewsIds = user.savedNews?.map(n => n.id || n._id || n) || [];
      setIsSaved(savedNewsIds.includes(article.id || article._id));
      
    } else {
      setIsLiked(false);
      setIsSaved(false);
    }
  }, [user, article]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (isLoading) return;

    try {
      setIsLoading(true);
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev - 1 : prev + 1);

      await api.post(`/news/${article.id || article._id}/like`);
    } catch (error) {
      setIsLiked(!isLiked);
      setLikesCount(prev => isLiked ? prev + 1 : prev - 1);
      console.error('Error toggling like:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (isLoading) return;

    try {
      setIsLoading(true);
      setIsSaved(!isSaved);

      await api.post(`/news/${article.id || article._id}/save`);
      await fetchProfile(); 
    } catch (error) {
      setIsSaved(!isSaved);
      console.error('Error toggling save:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formattedDate = new Date(article.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });

  return (
    <article className="group flex flex-col bg-bg border border-border rounded-xl overflow-hidden hover:border-muted transition-colors duration-300">
      
      {article.image && (
        <div className="w-full h-48 overflow-hidden border-b border-border bg-fg/5 relative">
          <img 
            src={article.image} 
            alt={article.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
      )}

      <div className="flex flex-col flex-grow p-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-fg tracking-wider uppercase">
            {article.source}
          </span>
          {article.category && (
            <span className="text-[10px] font-mono px-2 py-0.5 border border-border rounded-full text-muted">
              {article.category.name || article.category}
            </span>
          )}
        </div>

        <h2 className="text-xl font-bold tracking-tight mb-2 line-clamp-2 hover:text-industrial-accent transition-colors">
          <a href={article.sourceLink} target="_blank" rel="noopener noreferrer">
            {article.title}
          </a>
        </h2>

        <p className="text-sm text-muted mb-4 line-clamp-3 flex-grow">
          {article.description}
        </p>

        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {article.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="text-[10px] font-mono bg-fg/5 text-muted px-1.5 py-0.5 rounded">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
          <time className="text-xs text-muted font-mono">{formattedDate}</time>
          
          <div className="flex items-center gap-3">
            {/* Кнопка Коментарів */}
            <button 
              onClick={() => setIsCommentsOpen(true)}
              className="flex items-center gap-1 text-muted hover:text-fg transition-colors"
            >
              <MessageSquare size={16} />
              <span className="text-xs font-mono">{commentsCount}</span>
            </button>
            
            {/* АКТИВНА КНОПКА ЛАЙКУ */}
            <button 
              onClick={handleLike}
              className={`flex items-center gap-1 transition-colors ${isLiked ? 'text-red-500' : 'text-muted hover:text-red-500'}`}
            >
              <Heart size={16} className={isLiked ? 'fill-current' : ''} />
              <span className="text-xs font-mono">{likesCount}</span>
            </button>
            
            {/* АКТИВНА КНОПКА ЗБЕРЕЖЕННЯ */}
            <button 
              onClick={handleSave}
              className={`transition-colors ${isSaved ? 'text-industrial-accent' : 'text-muted hover:text-industrial-accent'}`}
            >
              <Bookmark size={16} className={isSaved ? 'fill-current' : ''} />
            </button>

            <a href={article.sourceLink} target="_blank" rel="noopener noreferrer" className="text-muted hover:text-fg transition-colors ml-1">
              <ExternalLink size={16} />
            </a>
          </div>
        </div>

      </div>

      {/* Виклик панелі коментарів */}
      <CommentsDrawer 
        isOpen={isCommentsOpen} 
        onClose={() => setIsCommentsOpen(false)} 
        newsId={article.id || article._id}
        articleTitle={article.title}
        onCommentAdded={() => setCommentsCount(prev => prev + 1)}
        onCommentDeleted={() => setCommentsCount(prev => Math.max(0, prev - 1))}
      />
    </article>
  );
}