import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, RefreshCw, Brain, Activity } from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import NewsCard from './components/NewsCard';
import CategoryFilter from './components/CategoryFilter';
import SettingsPanel from './components/Settings';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [stats, setStats] = useState({ totalArticles: 0, lastFetch: null });

  useEffect(() => {
    fetchArticles();
    fetchCategories();
    fetchStats();
  }, [selectedCategory]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/news`, {
        params: { category: selectedCategory }
      });
      setArticles(response.data);
    } catch (error) {
      toast.error('Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/categories`);
      setCategories(['all', ...response.data]);
    } catch (error) {
      console.error('Failed to fetch categories');
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/stats`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    toast.loading('Fetching and processing articles...', { duration: 1000 });
    try {
      const response = await axios.post(`${API_URL}/api/fetch-news`);
      const count = response.data.articlesProcessed;
      if (count > 0) {
        toast.success(`✨ Processed ${count} new articles with AI summaries!`);
      } else {
        toast.success('✓ All articles are up to date');
      }
      await fetchArticles();
      await fetchStats();
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
      toast.error(`Failed to fetch articles: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">
      <Toaster position="top-right" />
      
      <div className="fixed inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-blue-900/20" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-600/20 rounded-full filter blur-3xl animate-float" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full filter blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      </div>

      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="relative z-10 glass-dark border-b border-white/10"
      >
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Brain className="w-10 h-10 text-purple-500" />
              <div>
                <h1 className="text-3xl font-bold gradient-text">AI News Hub</h1>
                <p className="text-gray-400 text-sm">Intelligent News Aggregation</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="glass px-4 py-2 rounded-lg flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Activity className="w-4 h-4 text-green-400" />
                  <span className="text-sm text-gray-300">{stats.totalArticles} articles</span>
                </div>
                {stats.lastFetch && (
                  <div className="flex items-center space-x-2 border-l border-white/20 pl-4">
                    <RefreshCw className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-gray-400">
                      Last: {new Date(stats.lastFetch).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                )}
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleRefresh}
                disabled={loading}
                className="glass px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-white/10 transition-all duration-300 disabled:opacity-50"
              >
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSettings(!showSettings)}
                className="glass p-2 rounded-lg hover:bg-white/10 transition-all duration-300"
              >
                <Settings className="w-5 h-5" />
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      <main className="relative z-10 container mx-auto px-6 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="popLayout">
              {articles.map((article, index) => (
                <NewsCard key={article.id} article={article} index={index} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </main>

      <AnimatePresence>
        {showSettings && (
          <SettingsPanel onClose={() => setShowSettings(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
