import React from 'react';
import { motion } from 'framer-motion';
import { Hash, Zap, Brain, Cpu, Network, Sparkles } from 'lucide-react';

const CategoryFilter = ({ categories, selectedCategory, onCategoryChange }) => {
  const getCategoryIcon = (category) => {
    const icons = {
      'all': Hash,
      'AI': Brain,
      'machine learning': Cpu,
      'deep learning': Network,
      'GPT': Sparkles,
      'neural networks': Zap
    };
    const Icon = icons[category] || Hash;
    return <Icon className="w-4 h-4" />;
  };

  return (
    <div className="relative z-10 glass-dark border-b border-white/10">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center space-x-2 overflow-x-auto scrollbar-hide">
          {categories.map((category) => (
            <motion.button
              key={category}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onCategoryChange(category)}
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 whitespace-nowrap
                ${selectedCategory === category 
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white' 
                  : 'glass hover:bg-white/10 text-gray-300'
                }
              `}
            >
              {getCategoryIcon(category)}
              <span className="text-sm font-medium capitalize">{category}</span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryFilter;
