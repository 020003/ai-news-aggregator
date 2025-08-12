import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Save, Server, Key, Clock, ToggleLeft, ToggleRight, AlertCircle, CheckCircle, Settings as SettingsIcon, Thermometer } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const SettingsPanel = ({ onClose }) => {
  const [settings, setSettings] = useState({
    serpApiKey: '',
    ollamaHost: '',
    ollamaModel: 'llama2',
    fetchInterval: 60,
    autoFetch: true,
    contextWindow: 8192,
    temperature: 0.2
  });
  const [loading, setLoading] = useState(false);
  const [testingOllama, setTestingOllama] = useState(false);
  const [availableModels, setAvailableModels] = useState([]);
  const [loadingModels, setLoadingModels] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/settings`);
      setSettings(response.data);
      if (response.data.ollamaHost) {
        fetchAvailableModels(response.data.ollamaHost);
      }
    } catch (error) {
      toast.error('Failed to load settings');
    }
  };

  const fetchAvailableModels = useCallback(async (ollamaHost) => {
    if (!ollamaHost) return;
    
    setLoadingModels(true);
    try {
      const response = await axios.get(`${API_URL}/api/ollama-models?ollamaHost=${encodeURIComponent(ollamaHost)}`);
      setAvailableModels(response.data);
    } catch (error) {
      console.error('Failed to fetch models:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Connection failed';
      console.error('Model fetch error details:', errorMsg);
      setAvailableModels([]);
    } finally {
      setLoadingModels(false);
    }
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/settings`, settings);
      if (response.data.success) {
        toast.success('Settings saved successfully');
        onClose();
      } else {
        toast.error('Save failed: ' + (response.data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Save settings error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
      toast.error('Failed to save settings: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const testOllamaConnection = async () => {
    setTestingOllama(true);
    try {
      const response = await axios.post(`${API_URL}/api/settings`, {
        ...settings,
        testConnection: true
      });
      if (response.data.success) {
        toast.success('Ollama connection successful!');
        fetchAvailableModels(settings.ollamaHost);
      } else {
        toast.error('Connection test failed: ' + (response.data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Connection test error:', error);
      const errorMsg = error.response?.data?.error || error.message || 'Unknown error';
      toast.error('Failed to connect to Ollama server: ' + errorMsg);
    } finally {
      setTestingOllama(false);
    }
  };

  // Debounced model fetching to prevent flickering
  const debouncedFetchModels = useCallback(
    (() => {
      let timeoutId;
      return (host) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (host && host.trim()) {
            fetchAvailableModels(host);
          }
        }, 1000); // Wait 1 second after user stops typing
      };
    })(),
    [fetchAvailableModels]
  );

  const handleOllamaHostChange = (newHost) => {
    setSettings({ ...settings, ollamaHost: newHost });
    if (newHost && newHost.trim()) {
      debouncedFetchModels(newHost);
    } else {
      setAvailableModels([]);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-dark rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto neon-glow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold gradient-text">Settings</h2>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </motion.button>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <Key className="w-4 h-4 text-purple-400" />
              <span>SerpAPI Key</span>
            </label>
            <input
              type="password"
              value={settings.serpApiKey}
              onChange={(e) => setSettings({ ...settings, serpApiKey: e.target.value })}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
              placeholder="Enter your SerpAPI key"
            />
            <p className="text-xs text-gray-500">
              Get your API key from <a href="https://serpapi.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">serpapi.com</a>
            </p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <Server className="w-4 h-4 text-purple-400" />
              <span>Ollama Server URL</span>
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                value={settings.ollamaHost}
                onChange={(e) => handleOllamaHostChange(e.target.value)}
                className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
                placeholder="http://your-ollama-server:11434"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={testOllamaConnection}
                disabled={testingOllama}
                className="px-4 py-3 bg-purple-600/20 rounded-lg hover:bg-purple-600/30 transition-colors disabled:opacity-50"
              >
                {testingOllama ? (
                  <div className="animate-spin">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                ) : (
                  <CheckCircle className="w-5 h-5" />
                )}
              </motion.button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <Server className="w-4 h-4 text-purple-400" />
              <span>Ollama Model</span>
              {loadingModels && (
                <div className="animate-spin">
                  <AlertCircle className="w-4 h-4 text-purple-400" />
                </div>
              )}
            </label>
            <select
              value={settings.ollamaModel}
              onChange={(e) => setSettings({ ...settings, ollamaModel: e.target.value })}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
              disabled={loadingModels}
            >
              {availableModels.length > 0 ? (
                availableModels.map((model) => (
                  <option key={model.name} value={model.name}>
                    {model.name} ({model.size ? `${(model.size / 1024 / 1024 / 1024).toFixed(1)}GB` : 'Size unknown'})
                  </option>
                ))
              ) : (
                <>
                  <option value="llama2">Llama 2 (Fallback)</option>
                  <option value="llama3">Llama 3 (Fallback)</option>
                  <option value="mistral">Mistral (Fallback)</option>
                  <option value="mixtral">Mixtral (Fallback)</option>
                  <option value="gemma">Gemma (Fallback)</option>
                  <option value="phi">Phi (Fallback)</option>
                </>
              )}
            </select>
            {availableModels.length === 0 && !loadingModels && settings.ollamaHost && (
              <p className="text-xs text-yellow-500">
                Unable to fetch models. Using fallback options. Check your Ollama server connection.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>Auto-fetch Interval (minutes)</span>
            </label>
            <input
              type="number"
              min="5"
              max="1440"
              value={settings.fetchInterval}
              onChange={(e) => setSettings({ ...settings, fetchInterval: parseInt(e.target.value) })}
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
                <SettingsIcon className="w-4 h-4 text-purple-400" />
                <span>Context Window</span>
              </label>
              <select
                value={settings.contextWindow}
                onChange={(e) => setSettings({ ...settings, contextWindow: parseInt(e.target.value) })}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:border-purple-500 focus:outline-none transition-colors"
              >
                <option value={2048}>2K tokens</option>
                <option value={4096}>4K tokens</option>
                <option value={8192}>8K tokens</option>
                <option value={16384}>16K tokens</option>
                <option value={32768}>32K tokens</option>
                <option value={65536}>64K tokens</option>
                <option value={131072}>128K tokens</option>
              </select>
              <p className="text-xs text-gray-500">
                Maximum context length for AI processing
              </p>
            </div>

            <div className="space-y-2">
              <label className="flex items-center space-x-2 text-sm font-medium text-gray-300">
                <Thermometer className="w-4 h-4 text-purple-400" />
                <span>Temperature ({settings.temperature})</span>
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>Focused (0.0)</span>
                <span>Creative (1.0)</span>
              </div>
              <p className="text-xs text-gray-500">
                Controls randomness in AI responses
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg">
            <div className="flex items-center space-x-3">
              <Clock className="w-5 h-5 text-purple-400" />
              <div>
                <p className="font-medium">Auto-fetch News</p>
                <p className="text-xs text-gray-500">Automatically fetch new articles at set intervals</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSettings({ ...settings, autoFetch: !settings.autoFetch })}
              className="text-purple-400"
            >
              {settings.autoFetch ? (
                <ToggleRight className="w-8 h-8" />
              ) : (
                <ToggleLeft className="w-8 h-8" />
              )}
            </motion.button>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="px-6 py-3 glass rounded-lg hover:bg-white/10 transition-colors"
          >
            Cancel
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 flex items-center space-x-2"
          >
            <Save className="w-5 h-5" />
            <span>{loading ? 'Saving...' : 'Save Settings'}</span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SettingsPanel;
