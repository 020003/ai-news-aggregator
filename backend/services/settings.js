const db = require('./db');

async function initSettings() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY DEFAULT 1,
      serp_api_key TEXT,
      ollama_host TEXT,
      ollama_model VARCHAR(50),
      fetch_interval INTEGER,
      auto_fetch BOOLEAN,
      context_window INTEGER DEFAULT 8192,
      temperature REAL DEFAULT 0.2,
      CHECK (id = 1)
    )
  `);
  
  // Insert default settings if not exists
  await db.query(`
    INSERT INTO settings (id, ollama_host, ollama_model, fetch_interval, auto_fetch, context_window, temperature)
    VALUES (1, $1, 'llama2', 60, true, 8192, 0.2)
    ON CONFLICT (id) DO NOTHING
  `, [process.env.OLLAMA_HOST || 'http://localhost:11434']);
}

async function getSettings() {
  const result = await db.query('SELECT * FROM settings WHERE id = 1');
  if (result.rows.length === 0) {
    return {
      serpApiKey: process.env.SERP_API_KEY || '',
      ollamaHost: process.env.OLLAMA_HOST || 'http://localhost:11434',
      ollamaModel: 'llama2',
      fetchInterval: 60,
      autoFetch: true,
      contextWindow: 8192,
      temperature: 0.2
    };
  }
  
  const row = result.rows[0];
  return {
    serpApiKey: row.serp_api_key || '',
    ollamaHost: row.ollama_host || 'http://localhost:11434',
    ollamaModel: row.ollama_model || 'llama2',
    fetchInterval: row.fetch_interval || 60,
    autoFetch: row.auto_fetch !== null ? row.auto_fetch : true,
    contextWindow: row.context_window || 8192,
    temperature: row.temperature !== null ? row.temperature : 0.2
  };
}

async function updateSettings(settings) {
  await db.query(`
    UPDATE settings 
    SET serp_api_key = $1, ollama_host = $2, ollama_model = $3, 
        fetch_interval = $4, auto_fetch = $5, context_window = $6, temperature = $7
    WHERE id = 1
  `, [settings.serpApiKey, settings.ollamaHost, settings.ollamaModel, 
      settings.fetchInterval, settings.autoFetch, settings.contextWindow, settings.temperature]);
}

module.exports = { initSettings, getSettings, updateSettings };