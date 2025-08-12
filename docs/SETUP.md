# Setup Guide

## Detailed Installation Instructions

### System Requirements

- **Operating System**: Linux, macOS, or Windows with WSL2
- **Memory**: 4GB RAM minimum, 8GB recommended
- **Storage**: 2GB free space
- **Network**: Internet connection for API calls

### Step-by-Step Setup

#### 1. Prerequisites Installation

**Docker Installation:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install docker.io docker-compose

# macOS (using Homebrew)
brew install docker docker-compose

# Windows - Download Docker Desktop from docker.com
```

**Ollama Installation:**
```bash
# Linux/macOS
curl -fsSL https://ollama.ai/install.sh | sh

# Start Ollama service
ollama serve

# Pull a model
ollama pull llama3.1:8b
```

#### 2. Application Setup

**Clone and Configure:**
```bash
git clone https://github.com/YOUR_USERNAME/ai-news-aggregator.git
cd ai-news-aggregator

# Copy environment template
cp .env.example .env

# Edit with your credentials
nano .env
```

**Environment Configuration:**
```env
# Required: Get from serpapi.com
SERP_API_KEY=your_actual_api_key_here

# Update if Ollama is on different host
OLLAMA_HOST=http://localhost:11434
```

#### 3. First Run

```bash
# Build and start all services
docker-compose up --build

# Wait for services to start (30-60 seconds)
# Check logs if needed
docker-compose logs -f
```

#### 4. Verification

**Service Health Checks:**
```bash
# Frontend
curl http://localhost:8135

# Backend API
curl http://localhost:5000/api/stats

# Ollama Integration
curl http://localhost:5000/api/ollama-models
```

### Common Setup Issues

**Port Conflicts:**
```bash
# If ports are in use, modify docker-compose.yml
# Change "8135:3000" to "8136:3000" for frontend
# Change "5000:5000" to "5001:5000" for backend
```

**Ollama Not Responding:**
```bash
# Check Ollama status
ps aux | grep ollama

# Restart Ollama
pkill ollama
ollama serve

# Test connection
curl http://localhost:11434/api/tags
```

**Database Connection Issues:**
```bash
# Check PostgreSQL logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up --build
```

### Development Setup

**For Code Development:**
```bash
# Backend development
cd backend
npm install
npm run dev

# Frontend development (new terminal)
cd frontend
npm install
npm start

# Database access
docker exec -it ai-news-aggregator_postgres_1 psql -U user -d ainews
```

### Production Deployment

**Optimization for Production:**
```bash
# Use production compose file
docker-compose -f docker-compose.prod.yml up -d

# Enable SSL (configure reverse proxy)
# Setup monitoring and logging
# Configure automated backups
```

For additional help, see the main README.md or open an issue.