# SEO Pro Manager Backend

## Setup Instructions

### Local Development

1. **Install Dependencies**
```bash
cd backend
npm install -g pnpm
pnpm install
```

2. **Database Setup**
```bash
# Install PostgreSQL locally or use Docker
docker run --name seopro-postgres -e POSTGRES_PASSWORD=seopro123 -e POSTGRES_DB=seo_pro_manager -e POSTGRES_USER=seopro -p 5432:5432 -d postgres:15-alpine
```

3. **Environment Configuration**
```bash
cp .env.example .env
# Edit .env with your API keys and database URL
```

4. **Run Migrations**
```bash
pnpm run migrate
```

5. **Start Development Server**
```bash
pnpm run dev
```

### Production Deployment (VPS)

1. **Using Docker Compose**
```bash
# Clone the repository
git clone <your-repo>
cd backend

# Set environment variables
export OPENAI_API_KEY=your-openai-key
export SERP_API_KEY=your-serp-key

# Start services
docker-compose up -d
```

2. **Manual VPS Setup**
```bash
# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Setup database
sudo -u postgres createuser --interactive
sudo -u postgres createdb seo_pro_manager

# Install pnpm
npm install -g pnpm

# Clone and setup project
git clone <your-repo>
cd backend
pnpm install
pnpm run build
pnpm run migrate

# Start with PM2 (process manager)
npm install -g pm2
pm2 start dist/server.js --name "seo-pro-api"
pm2 save
pm2 startup
```

### API Endpoints

- **Authentication**: `/api/auth/*`
- **Clients**: `/api/clients/*`
- **Keywords**: `/api/keywords/*`
- **SEO Tools**: `/api/seo/*`
- **Admin**: `/api/admin/*`

### Required Environment Variables

```
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://username:password@localhost:5432/seo_pro_manager
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-api-key
SERP_API_KEY=your-serp-api-key
```

### API Documentation

The API provides real-time SEO data using:
- **SERP API** for keyword research, rankings, and competitor analysis
- **OpenAI API** for content optimization and AI-powered suggestions
- **Puppeteer** for technical SEO audits

Default admin credentials:
- Email: admin@seopro.com  
- Password: admin123

Change these immediately after deployment!