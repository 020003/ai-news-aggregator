const express = require('express');
const { initSettings, getSettings, updateSettings } = require('./services/settings');
const cors = require('cors');
const cron = require('node-cron');
const { initDB } = require('./services/db');
const { fetchAndProcessNews } = require('./services/newsService');
const { testOllamaConnection, getAvailableModels } = require('./services/ollamaService');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Initialize database
initDB().then(() => {
  initSettings();
}).catch(console.error);

// Cache for settings (will be loaded from DB)
let cachedSettings = null;

// API Routes
app.get('/api/news', async (req, res) => {
  try {
    const { category, limit = 20, offset = 0 } = req.query;
    const db = require('./services/db');
    let query = 'SELECT * FROM articles';
    const params = [];
    
    if (category && category !== 'all') {
      query += ' WHERE category = $1';
      params.push(category);
    }
    
    query += ' ORDER BY published_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);
    
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/categories', async (req, res) => {
  try {
    const db = require('./services/db');
    const result = await db.query('SELECT DISTINCT category FROM articles WHERE category IS NOT NULL');
    res.json(result.rows.map(r => r.category));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/settings', async (req, res) => {
  try {
    const settings = await getSettings();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    const { testConnection, ...newSettings } = req.body;
    
    if (newSettings.ollamaHost) {
      const isConnected = await testOllamaConnection(newSettings.ollamaHost);
      if (!isConnected) {
        return res.status(400).json({ error: 'Cannot connect to Ollama server' });
      }
    }
    
    // Only update settings if it's not just a connection test
    if (!testConnection) {
      await updateSettings(newSettings);
      cachedSettings = newSettings; // Update in-memory cache
      
      if (req.body.fetchInterval) {
        restartCronJob();
      }
    }
    
    res.json({ success: true, settings: testConnection ? req.body : newSettings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/fetch-news', async (req, res) => {
  try {
    const currentSettings = await getSettings();
    const result = await fetchAndProcessNews(currentSettings);
    res.json({ success: true, articlesProcessed: result.count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const db = require('./services/db');
    const totalArticles = await db.query('SELECT COUNT(*) FROM articles');
    const lastFetch = await db.query('SELECT MAX(created_at) as last_fetch FROM articles');
    const categoryCounts = await db.query('SELECT category, COUNT(*) as count FROM articles GROUP BY category');
    
    res.json({
      totalArticles: parseInt(totalArticles.rows[0].count),
      lastFetch: lastFetch.rows[0].last_fetch,
      categoryCounts: categoryCounts.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/ollama-models', async (req, res) => {
  try {
    const { ollamaHost } = req.query;
    if (!ollamaHost) {
      return res.status(400).json({ error: 'Ollama host is required' });
    }
    
    const models = await getAvailableModels(ollamaHost);
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cron job for automatic fetching
let cronJob;
async function restartCronJob() {
  if (cronJob) cronJob.stop();
  const currentSettings = await getSettings();
  if (currentSettings.autoFetch) {
    cronJob = cron.schedule(`*/${currentSettings.fetchInterval} * * * *`, async () => {
      console.log('Running scheduled news fetch...');
      const latestSettings = await getSettings();
      await fetchAndProcessNews(latestSettings);
    });
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  restartCronJob().catch(console.error);
});
