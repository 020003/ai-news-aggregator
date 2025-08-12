import React from 'react';
import { motion } from 'framer-motion';
import { ExternalLink, Clock, Tag, Sparkles, TrendingUp, Star, Download } from 'lucide-react';

const NewsCard = ({ article, index }) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDateTime = (date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRelevanceColor = (score) => {
    if (score >= 8) return 'text-green-400';
    if (score >= 6) return 'text-yellow-400';
    return 'text-gray-400';
  };

  const getImportanceColor = (score) => {
    if (score >= 8) return 'text-red-400';
    if (score >= 6) return 'text-orange-400';
    return 'text-gray-400';
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -5 }}
      className="glass rounded-xl p-6 hover:bg-white/10 transition-all duration-300 group relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center space-x-1 px-3 py-1 bg-purple-600/20 rounded-full text-xs text-purple-400">
              <Tag className="w-3 h-3" />
              <span>{article.category}</span>
            </span>
            {article.relevance_score && (
              <span 
                className={`inline-flex items-center space-x-1 px-2 py-1 bg-black/20 rounded-full text-xs ${getRelevanceColor(article.relevance_score)} cursor-help`}
                title="Relevance Score: How related this article is to AI/ML/tech advancement. 1=not related, 5=somewhat related, 8+=highly relevant to AI/tech community"
              >
                <TrendingUp className="w-3 h-3" />
                <span>{article.relevance_score}/10</span>
              </span>
            )}
            {article.importance_score && (
              <span 
                className={`inline-flex items-center space-x-1 px-2 py-1 bg-black/20 rounded-full text-xs ${getImportanceColor(article.importance_score)} cursor-help`}
                title="Importance Score: How significant this development is. 1=minor news, 5=notable development, 8+=major breakthrough or game-changing announcement"
              >
                <Star className="w-3 h-3" />
                <span>{article.importance_score}/10</span>
              </span>
            )}
          </div>
          <div className="flex flex-col items-end space-y-1">
            <span className="text-xs text-gray-500 flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Published {formatDate(article.published_at)}</span>
            </span>
            {article.created_at && (
              <span className="text-xs text-gray-400 flex items-center space-x-1">
                <Download className="w-3 h-3" />
                <span>Fetched {formatDateTime(article.created_at)}</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="text-lg font-bold mb-3 line-clamp-2 group-hover:text-purple-400 transition-colors">
          {article.title}
        </h3>

        {article.summary && (
          <div className="mb-4">
            <div className="flex items-center space-x-1 mb-2 text-xs text-gray-400">
              <Sparkles className="w-3 h-3" />
              <span>AI Summary</span>
            </div>
            <div className="bg-white/5 rounded-lg p-3 border-l-2 border-purple-500/50">
              <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">
                {article.summary}
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-gray-500">{article.source}</span>
          <motion.a
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <span className="text-sm">Read more</span>
            <ExternalLink className="w-4 h-4" />
          </motion.a>
        </div>
      </div>
    </motion.article>
  );
};

export default NewsCard;
