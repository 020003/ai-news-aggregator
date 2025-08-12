# API Documentation

## Base URL

```
http://localhost:5000/api
```

## Authentication

Currently, no authentication is required for local development. In production, consider implementing API key authentication.

## Endpoints

### News Operations

#### GET /news

Fetch articles with optional filtering and pagination.

**Parameters:**
- `category` (string, optional): Filter by category ("AI", "machine learning", etc.)
- `limit` (number, optional): Number of articles to return (default: 20)
- `offset` (number, optional): Number of articles to skip (default: 0)

**Example Request:**
```bash
curl "http://localhost:5000/api/news?category=AI&limit=10&offset=0"
```

**Example Response:**
```json
[
  {
    "id": 123,
    "title": "Revolutionary AI Breakthrough",
    "url": "https://example.com/article",
    "content": "Scientists have developed...",
    "summary": "A new AI model shows remarkable...",
    "category": "AI",
    "source": "Tech News",
    "published_at": "2025-01-15T10:30:00Z",
    "created_at": "2025-01-15T12:45:00Z",
    "updated_at": "2025-01-15T12:45:00Z",
    "relevance_score": 9,
    "importance_score": 7
  }
]
```

#### POST /fetch-news

Trigger manual fetching of new articles from SerpAPI.

**Request Body:** None required

**Example Request:**
```bash
curl -X POST "http://localhost:5000/api/fetch-news" \
  -H "Content-Type: application/json"
```

**Example Response:**
```json
{
  "success": true,
  "articlesProcessed": 5
}
```

#### GET /categories

Get list of available article categories.

**Example Response:**
```json
["AI", "machine learning", "deep learning", "GPT", "neural networks"]
```

#### GET /stats

Get system statistics and metrics.

**Example Response:**
```json
{
  "totalArticles": 150,
  "lastFetch": "2025-01-15T12:45:00Z",
  "categoryCounts": [
    {"category": "AI", "count": "45"},
    {"category": "machine learning", "count": "38"},
    {"category": "deep learning", "count": "32"}
  ]
}
```

### Configuration

#### GET /settings

Get current application settings.

**Example Response:**
```json
{
  "serpApiKey": "sk-***masked***",
  "ollamaHost": "http://localhost:11434",
  "ollamaModel": "llama3.1:8B",
  "fetchInterval": 60,
  "autoFetch": true
}
```

#### POST /settings

Update application settings.

**Request Body:**
```json
{
  "serpApiKey": "your_api_key",
  "ollamaHost": "http://localhost:11434",
  "ollamaModel": "llama3.1:8B",
  "fetchInterval": 60,
  "autoFetch": true,
  "testConnection": false
}
```

**Special Parameters:**
- `testConnection` (boolean): If true, only tests the connection without saving

**Example Response:**
```json
{
  "success": true,
  "settings": {
    "serpApiKey": "your_api_key",
    "ollamaHost": "http://localhost:11434",
    "ollamaModel": "llama3.1:8B",
    "fetchInterval": 60,
    "autoFetch": true
  }
}
```

#### GET /ollama-models

Get available Ollama models from the configured server.

**Parameters:**
- `ollamaHost` (string, required): Ollama server URL

**Example Request:**
```bash
curl "http://localhost:5000/api/ollama-models?ollamaHost=http%3A//localhost%3A11434"
```

**Example Response:**
```json
[
  {
    "name": "llama3.1:8B",
    "model": "llama3.1:8B",
    "size": 4920753328,
    "modified_at": "2025-01-15T10:30:00Z",
    "details": {
      "parameter_size": "8.0B",
      "quantization_level": "Q4_K_M"
    }
  }
]
```

## Error Responses

All endpoints return appropriate HTTP status codes and error messages:

**400 Bad Request:**
```json
{
  "error": "Cannot connect to Ollama server"
}
```

**500 Internal Server Error:**
```json
{
  "error": "Database connection failed"
}
```

## Rate Limiting

Currently no rate limiting is implemented. Consider adding rate limiting for production use:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## CORS

CORS is enabled for all origins in development. For production, restrict to specific domains:

```javascript
app.use(cors({
  origin: ['https://yourdomain.com', 'https://app.yourdomain.com']
}));
```

## WebSocket Support

Future versions may include WebSocket support for real-time updates:

```javascript
// Planned WebSocket endpoints
// ws://localhost:5000/articles - Real-time article updates
// ws://localhost:5000/status - System status updates
```

## Testing

Test the API using curl, Postman, or any HTTP client:

```bash
# Test health
curl http://localhost:5000/api/stats

# Test Ollama integration
curl http://localhost:5000/api/ollama-models?ollamaHost=http://localhost:11434

# Trigger news fetch
curl -X POST http://localhost:5000/api/fetch-news
```