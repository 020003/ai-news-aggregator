const { initDB } = require('./services/db');
const { getSettings } = require('./services/settings');
const { summarizeText } = require('./services/ollamaService');
const db = require('./services/db');

async function updateArticleSummaries() {
  try {
    console.log('Initializing database...');
    await initDB();
    
    console.log('Getting settings from database...');
    const settings = await getSettings();
    
    if (!settings.ollamaHost) {
      console.error('No Ollama host configured');
      return;
    }
    
    console.log(`Using Ollama host: ${settings.ollamaHost}`);
    console.log(`Using model: ${settings.ollamaModel || 'llama2'}`);
    
    // Get all articles that need summary updates (those with truncated summaries)
    const result = await db.query('SELECT id, title, content, summary FROM articles WHERE summary LIKE \'%...\'');
    console.log(`Found ${result.rows.length} articles to update`);
    
    let updatedCount = 0;
    for (const article of result.rows) {
      try {
        console.log(`Updating article ${article.id}: "${article.title.substring(0, 50)}..."`);
        
        const newSummary = await summarizeText(
          `${article.title}. ${article.content}`,
          settings.ollamaHost,
          settings.ollamaModel || 'llama3.1:8B'
        );
        
        await db.query(
          'UPDATE articles SET summary = $1, updated_at = NOW() WHERE id = $2',
          [newSummary, article.id]
        );
        
        updatedCount++;
        console.log(`✓ Updated article ${article.id}`);
        
        // Add a small delay to avoid overwhelming Ollama
        await new Promise(resolve => setTimeout(resolve, 1000));
        
      } catch (error) {
        console.error(`Error updating article ${article.id}:`, error.message);
      }
    }
    
    console.log(`\nCompleted! Updated ${updatedCount} out of ${result.rows.length} articles.`);
    process.exit(0);
    
  } catch (error) {
    console.error('Error updating summaries:', error);
    process.exit(1);
  }
}

updateArticleSummaries();