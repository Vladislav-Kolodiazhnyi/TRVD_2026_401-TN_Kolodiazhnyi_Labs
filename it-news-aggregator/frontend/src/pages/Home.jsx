import { useState, useEffect } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import NewsCard from '../components/ui/NewsCard';

export default function Home() {
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategorySlug = searchParams.get('category');
  
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data.data || []);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        if (page === 1) setIsLoading(true);
        else setIsFetchingMore(true);
        setError(null);

        let url = `/news?page=${page}&limit=9`;
        
        if (activeCategorySlug) {
          url += `&category=${activeCategorySlug}`;
        }

        const response = await api.get(url);
        
        const responseData = response.data.data;
        const fetchedNews = Array.isArray(responseData) ? responseData : responseData?.news || [];
        const totalPages = responseData?.totalPages || 1;

        if (page === 1) {
          setNews(fetchedNews);
        } else {
          setNews(prev => [...prev, ...fetchedNews]);
        }

        if (Array.isArray(responseData)) {
          setHasMore(fetchedNews.length === 9);
        } else {
          setHasMore(page < totalPages);
        }

      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch news. Is the backend running?');
      } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
      }
    };

    fetchNews();
  }, [activeCategorySlug, page]);

  const handleCategoryClick = (categorySlug) => {
    if (activeCategorySlug === categorySlug) return; 
    
    if (categorySlug) {
      setSearchParams({ category: categorySlug });
    } else {
      setSearchParams({});
    }
    
    setPage(1); 
    setNews([]); 
    setHasMore(false);
  };

  const handleLoadMore = () => {
    if (!isFetchingMore && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  return (
    <div className="py-6 animate-in fade-in duration-500">
      
      {/* Заголовок сторінки */}
      <div className="mb-6 border-b border-border pb-4">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Latest News</h1>
        {/*<p className="text-muted text-sm">
          Curated tech news, automatically categorized and tagged by AI.
        </p>*/}
      </div>

      {/* ПАНЕЛЬ КАТЕГОРІЙ */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
        {/* Кнопка "All News" */}
        <button
          onClick={() => handleCategoryClick(null)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border ${
            !activeCategorySlug
              ? 'bg-fg text-bg border-fg' 
              : 'bg-transparent text-muted border-border hover:border-fg hover:text-fg'
          }`}
        >
          All News
        </button>

        {/* Динамічні категорії з БД */}
        {categories.map((cat) => (
          <button
            key={cat._id || cat.id}
            onClick={() => handleCategoryClick(cat.slug)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors border ${
              activeCategorySlug === cat.slug
                ? 'bg-fg text-bg border-fg' 
                : 'bg-transparent text-muted border-border hover:border-fg hover:text-fg'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Стан помилки */}
      {error && !isLoading && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-500">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold mb-1">Connection Error</h3>
            <p className="text-sm opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Головний лоадер */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted">
          <Loader2 size={32} className="animate-spin mb-4" />
          <p className="font-mono text-sm uppercase tracking-widest">Loading feed...</p>
        </div>
      ) : (
        <>
          {/* Сітка новин */}
          {news.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {news.map((article) => (
                <NewsCard key={article.id || article._id} article={article} />
              ))}
            </div>
          ) : (
            !error && (
              <div className="text-center py-20 border border-dashed border-border rounded-xl">
                <p className="text-muted mb-2">No news found in this category.</p>
                <button 
                  onClick={() => handleCategoryClick(null)}
                  className="text-sm text-industrial-accent hover:underline mt-2"
                >
                  Back to all news
                </button>
              </div>
            )
          )}

          {/* Кнопка "Load More" */}
          {news.length > 0 && hasMore && (
            <div className="mt-12 flex justify-center">
              <button
                onClick={handleLoadMore}
                disabled={isFetchingMore}
                className="px-6 py-2.5 bg-fg/5 hover:bg-fg/10 border border-border rounded-xl text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {isFetchingMore ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load More'
                )}
              </button>
            </div>
          )}
        </>
      )}

    </div>
  );
}