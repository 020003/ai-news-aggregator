const axios = require('axios');
const db = require('./db');
const { summarizeText, assessRelevanceAndImportance } = require('./ollamaService');

async function fetchAndProcessNews(settings) {
  try {
    // Fetch news from SerpAPI
    const categories = ['AI', 'machine learning', 'deep learning', 'GPT', 'neural networks'];
    const articles = [];
    
    for (const category of categories) {
      const response = await axios.get('https://serpapi.com/search', {
        params: {
          api_key: settings.serpApiKey,
          engine: 'google',
          q: `${category} news`,
          tbm: 'nws',
          num: 10
        }
      });
      
      if (response.data.news_results) {
        for (const item of response.data.news_results) {
          articles.push({
            title: item.title,
            url: item.link,
            content: item.snippet,
            category: category,
            source: item.source,
            published_at: item.date ? (isNaN(new Date(item.date)) ? new Date() : new Date(item.date)) : new Date()
          });
        }
      }
    }
    
    // Process and store articles
    let processedCount = 0;
    for (const article of articles) {
      try {
        // Check if article already exists
        const existing = await db.query('SELECT id FROM articles WHERE url = $1', [article.url]);
        if (existing.rows.length > 0) continue;
        
        // Generate summary using Ollama
        const summary = await summarizeText(
          `${article.title}. ${article.content}`,
          settings.ollamaHost,
          settings.ollamaModel,
          settings.contextWindow || 8192,
          settings.temperature || 0.2
        );
        
        // Assess relevance and importance
        const { relevance, importance } = await assessRelevanceAndImportance(
          article.title,
          article.content,
          settings.ollamaHost,
          settings.ollamaModel,
          settings.contextWindow || 8192,
          settings.temperature || 0.2
        );
        
        // Store in database
        await db.query(
          `INSERT INTO articles (title, url, content, summary, category, source, published_at, relevance_score, importance_score)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [article.title, article.url, article.content, summary, article.category, article.source, article.published_at, relevance, importance]
        );
        
        processedCount++;
      } catch (error) {
        console.error('Error processing article:', error);
      }
    }
    
    return { count: processedCount };
  } catch (error) {
    console.error('Error fetching news:', error);
    throw error;
  }
}

module.exports = { fetchAndProcessNews };
