# AI News Aggregator 🤖📰

A modern, intelligent news aggregation platform that fetches AI-related articles, summarizes them using local Ollama models, and provides relevance scoring. Built with React, Node.js, PostgreSQL, and Docker.

## ✨ Features

### 🔥 Core Functionality
- **Automated News Fetching**: Pulls the latest AI/ML articles from SerpAPI
- **AI-Powered Summaries**: Uses local Ollama models for article summarization
- **Intelligent Scoring**: Automatic relevance (1-10) and importance (1-10) scoring
- **Real-time Updates**: Manual refresh with live processing feedback
- **Category Filtering**: Browse by AI, Machine Learning, Deep Learning, GPT, Neural Networks

### 📊 Smart Features
- **Dual Timestamps**: Shows both publication date and fetch date
- **Visual Indicators**: Color-coded relevance and importance badges
- **Responsive Design**: Beautiful dark theme with smooth animations
- **Settings Panel**: Configure API keys, Ollama host, and fetch intervals

### 🎨 User Experience
- **Modern UI**: Glass morphism design with purple/blue gradients
- **Framer Motion**: Smooth animations and transitions
- **Toast Notifications**: Real-time feedback for all operations
- **Loading States**: Visual feedback during processing

## 🏗️ Architecture

```
ai-news-aggregator/
├── frontend/          # React.js frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── NewsCard.jsx      # Article display component
│   │   │   ├── Settings.jsx      # Configuration panel
│   │   │   └── CategoryFilter.jsx # Category selection
│   │   └── App.jsx               # Main application
├── backend/           # Node.js API server
│   ├── services/
│   │   ├── newsService.js        # Article fetching logic
│   │   ├── ollamaService.js      # AI summarization
│   │   ├── settings.js           # Configuration management
│   │   └── db.js                 # Database connection
│   └── server.js                 # Express server
├── docker-compose.yml # Container orchestration
└── docs/              # Documentation and screenshots
```

## 🚀 Quick Start

### Prerequisites

- **Docker & Docker Compose** (required)
- **Ollama Server** (for AI summarization)
- **SerpAPI Account** (for news fetching)

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ai-news-aggregator.git
cd ai-news-aggregator
```

### 2. Environment Setup

Create your environment file:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
SERP_API_KEY=your_serpapi_key_here
OLLAMA_HOST=http://localhost:11434
```

### 3. Start the Services

```bash
docker-compose up --build
```

### 4. Access the Application

- **Frontend**: http://localhost:8135
- **Backend API**: http://localhost:5000
- **Database**: PostgreSQL on port 5432

## 🔧 Configuration

### SerpAPI Setup

1. Sign up at [SerpAPI](https://serpapi.com)
2. Get your API key from the dashboard
3. Add it to your `.env` file

### Ollama Setup

1. Install Ollama: https://ollama.ai
2. Pull a model: `ollama pull llama3.1:8b`
3. Start Ollama server: `ollama serve`
4. Update `OLLAMA_HOST` in `.env` if using remote server

### Settings Panel

Configure the application through the web interface:

- **SerpAPI Key**: Your news fetching API key
- **Ollama Server**: URL to your Ollama instance
- **Model Selection**: Choose from available Ollama models
- **Fetch Interval**: How often to auto-fetch (minutes)
- **Auto-fetch Toggle**: Enable/disable automatic updates

## 📱 User Interface

### Main Dashboard

- **Header Stats**: Total articles and last fetch time
- **Refresh Button**: Manual news fetching with progress
- **Category Filter**: Filter by AI topic areas
- **Article Cards**: Rich article display with scores

### Article Cards

Each article shows:
- **Publication Date**: When the article was originally published
- **Fetch Date**: When our system retrieved it
- **Relevance Score**: 1-10 rating for AI/tech relevance
- **Importance Score**: 1-10 rating for impact/significance
- **AI Summary**: Clean, 3-4 sentence summary
- **Source & Category**: Publication source and topic category

## 🔄 API Endpoints

### News Operations
```bash
GET  /api/news              # Fetch articles (with pagination)
POST /api/fetch-news        # Trigger new article fetch
GET  /api/categories        # Get available categories
GET  /api/stats             # Get system statistics
```

### Configuration
```bash
GET  /api/settings          # Get current settings
POST /api/settings          # Update settings
GET  /api/ollama-models     # Get available Ollama models
```

### Example Response
```json
{
  "id": 123,
  "title": "Breakthrough in Neural Network Architecture",
  "url": "https://example.com/article",
  "content": "Research shows...",
  "summary": "Researchers developed a new neural network...",
  "category": "neural networks",
  "source": "AI Research Journal",
  "published_at": "2025-01-15T10:30:00Z",
  "created_at": "2025-01-15T12:45:00Z",
  "relevance_score": 9,
  "importance_score": 7
}
```

## 🐳 Docker Services

### Services Overview
- **frontend**: React app (port 8135)
- **backend**: Node.js API (port 5000)  
- **postgres**: PostgreSQL database (port 5432)

### Development Mode
```bash
# Start with file watching
docker-compose up

# Rebuild containers
docker-compose up --build

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Production Deployment
```bash
# Start in background
docker-compose up -d

# Scale services
docker-compose up --scale backend=2

# Stop services
docker-compose down
```

## 🛠️ Development

### Local Development Setup

1. **Backend Development**:
```bash
cd backend
npm install
npm run dev
```

2. **Frontend Development**:
```bash
cd frontend
npm install
npm start
```

3. **Database Setup**:
```bash
# Connect to database
docker exec -it postgres_container psql -U user -d ainews

# View tables
\dt

# Check articles
SELECT * FROM articles LIMIT 5;
```

### Adding New Features

1. **Backend Routes**: Add to `backend/server.js`
2. **Database Changes**: Update `backend/services/db.js`
3. **Frontend Components**: Add to `frontend/src/components/`
4. **Styling**: Use Tailwind classes with dark theme

## 🎯 Workflow

### Automatic News Processing

1. **Fetch**: SerpAPI retrieves latest articles
2. **Filter**: Remove duplicates and invalid content
3. **Summarize**: Ollama generates 3-4 sentence summaries
4. **Score**: AI evaluates relevance and importance
5. **Store**: Save to PostgreSQL with timestamps
6. **Display**: Real-time UI updates

### Manual Refresh Process

1. Click refresh button
2. Loading spinner appears
3. Toast notification shows progress
4. Backend fetches new articles
5. Ollama processes summaries and scores
6. UI updates with new content
7. Success notification displays count

## ⚠️ Security

### Environment Variables
- **Never commit** `.env` files
- Use `.env.example` for templates
- Store secrets securely in production

### API Keys
- Rotate SerpAPI keys regularly
- Monitor usage limits
- Use environment variables only

### Database Security
- Use strong passwords
- Enable SSL in production
- Regular backups

## 🐛 Troubleshooting

### Common Issues

**Ollama Connection Failed**
```bash
# Check Ollama status
curl http://localhost:11434/api/tags

# Start Ollama
ollama serve

# Test in settings panel
```

**Database Connection Error**
```bash
# Check container logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

**SerpAPI Quota Exceeded**
```bash
# Check your usage at serpapi.com
# Upgrade plan or wait for reset
```

### Performance Tips

1. **Ollama Models**: Use smaller models for faster processing
2. **Fetch Interval**: Increase interval to reduce API calls
3. **Article Limit**: Limit articles per fetch in `newsService.js`
4. **Database**: Regular VACUUM and indexing

## 📈 Monitoring

### Health Checks
```bash
# Check all services
curl http://localhost:5000/api/stats

# Test Ollama
curl http://localhost:5000/api/ollama-models

# Database connection
docker exec postgres_container pg_isready
```

### Logs
```bash
# View all logs
docker-compose logs

# Follow specific service
docker-compose logs -f backend

# Filter errors
docker-compose logs | grep ERROR
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow existing code style
- Add tests for new features
- Update documentation
- Test with multiple Ollama models

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Ollama** - Local AI model inference
- **SerpAPI** - News data source
- **Framer Motion** - Smooth animations
- **Tailwind CSS** - Utility-first styling
- **PostgreSQL** - Reliable data storage

## 🔮 Roadmap

- [ ] RSS feed support
- [ ] Email notifications
- [ ] Article bookmarking
- [ ] Advanced filtering
- [ ] Custom AI prompts
- [ ] Multi-language support
- [ ] Mobile app
- [ ] Analytics dashboard

---

**Made with ❤️ and 🤖 AI**

For support, please open an issue or contact the maintainers.
