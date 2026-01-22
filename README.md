# 💰 WealthSage - Personal Finance Management Platform

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3-blue?logo=react)](https://reactjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11-blue?logo=python)](https://www.python.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)](https://nodejs.org/)

A comprehensive personal finance management application that helps users track expenses, manage investments, analyze stocks, plan budgets, and achieve financial goals with AI-powered insights.

## 🌟 Key Features

### 💳 Expense Management
- Track daily expenses with categories
- Automatic categorization using AI
- Receipt scanning and OCR support
- Expense analytics and trends
- CSV/Excel export functionality

### 📊 Income & Budget Management
- Multiple income source tracking
- Budget creation and monitoring
- Budget vs actual comparison
- Spending alerts and notifications
- Special income handling

### 🏦 Investment & Stock Tracking
- Real-time stock price tracking with Yahoo Finance
- Portfolio management
- Stock recommendations based on risk profile
- Market trend analysis
- Alpha Vantage integration (optional)

### 🎯 Financial Goals
- Goal setting and tracking
- Progress monitoring
- Milestone celebrations
- Goal-based savings recommendations

### 🤖 AI-Powered Features
- ChatBot for financial advice (OpenAI integration)
- ML-based spending predictions
- Anomaly detection for unusual transactions
- Personalized financial recommendations

### 🏆 Rewards & Gamification
- Achievement system
- Reward points
- Milestones and badges
- Financial literacy challenges

### 📱 Multi-Role Support
- **Professional Dashboard** - Investment focus
- **Homemaker Dashboard** - Budget & expense focus
- **Elderly Dashboard** - Simplified interface
- **Admin Panel** - User management

### 🔐 Security
- Google OAuth 2.0 authentication
- JWT token-based authorization
- Rate limiting & suspicious activity detection
- XSS & CSRF protection

## 🏗️ Tech Stack

**Frontend:** React 18.3 + Vite 6.3.5 + Tailwind CSS  
**Backend:** FastAPI + Python 3.11 + SQLite + SQLAlchemy  
**APIs:** OpenAI, Google OAuth, Yahoo Finance, Alpha Vantage, Tavily

## 📋 Project Structure

```
WealthSage/
├── frontend/                    # React frontend application
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components
│   │   ├── context/            # React Context providers
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API services
│   │   └── utils/              # Utility functions
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── backend/                     # FastAPI backend server
│   ├── app/                    # Application code
│   ├── database.py             # Database models
│   ├── expenses_api.py         # Expense endpoints
│   ├── income_api.py           # Income endpoints
│   ├── goals_api.py            # Goals endpoints
│   ├── stock_api.py            # Stock endpoints
│   ├── rewards_api.py          # Rewards endpoints
│   ├── notifications_api.py    # Notifications endpoints
│   ├── ml_api.py               # ML/AI endpoints
│   ├── ml_models.py            # ML components
│   ├── security_middleware.py  # Security & rate limiting
│   ├── email_service.py        # Email notifications
│   ├── requirements.txt        # Python dependencies
│   ├── .env                    # Configuration
│   └── venv/                   # Python virtual environment
│
├── SETUP_GUIDE.md              # Detailed setup guide
└── README.md                   # This file
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ & npm
- Python 3.11+
- Git

### Installation

#### 1. Clone & Setup Backend
```bash
git clone https://github.com/Charanya-16/Wealthsage.git
cd Wealthsage/backend

# Create virtual environment
python -m venv venv

# Activate (Windows):
.\venv\Scripts\activate
# Or (macOS/Linux):
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Setup environment
cp env.example .env
```

#### 2. Setup Frontend
```bash
cd ../frontend
npm install
```

#### 3. Configure API Keys
Edit `backend/.env`:
```env
# Database
DATABASE_URL=sqlite:///./wealthsage.db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:5173/auth/callback

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Stock APIs (optional)
ALPHA_VANTAGE_API_KEY=your-alpha-vantage-key

# Tavily API
TAVILY_API_KEY=your-tavily-key

# Redis (optional)
REDIS_URL=redis://localhost:6379
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
.\venv\Scripts\activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
→ Access at `http://localhost:8000` | Docs at `http://localhost:8000/docs`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
→ Access at `http://localhost:5173`

## 📖 Documentation

- **[Setup Guide](./SETUP_GUIDE.md)** - Detailed installation instructions
- **[Backend README](./backend/README.md)** - Architecture & API details
- **[API Documentation](http://localhost:8000/docs)** - Live Swagger UI (when backend running)

## 🔑 Setting Up API Keys

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web application)
5. Add authorized redirect URI: `http://localhost:5173/auth/callback`
6. Copy Client ID and Secret to `.env`

### OpenAI API
1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create new API key
3. Add to `.env` as `OPENAI_API_KEY`

### Alpha Vantage (Optional)
1. Get free key at [Alpha Vantage](https://www.alphavantage.co/)
2. Free tier: 5 calls/minute, 500 calls/day
3. Add to `.env` as `ALPHA_VANTAGE_API_KEY`

### Tavily API (Optional)
1. Visit [Tavily AI](https://tavily.com/)
2. Get API key
3. Add to `.env` as `TAVILY_API_KEY`

## 🎯 Features Breakdown

### 💰 Expense Tracking
- Categorize transactions automatically
- Track spending patterns
- Export to Excel/CSV
- Receipt uploads with OCR

### 💸 Income Management
- Multiple income sources
- Salary tracking
- Bonus management
- Income forecasting

### 📈 Investment Portfolio
- Stock tracking
- Real-time price updates
- Portfolio analytics
- Risk assessment

### 🎯 Goal Planning
- Create financial goals
- Track progress
- Milestone celebrations
- Achievement badges

### 🤖 AI & ML
- ChatBot for financial advice
- Spending predictions
- Anomaly detection
- Personalized recommendations

### 🏆 Rewards System
- 10+ achievements
- Points & badges
- Leaderboards
- Challenges

## 🔐 Security Features

- **Authentication:** Google OAuth 2.0 + JWT tokens
- **Rate Limiting:** 100 requests/hour per IP, 10/minute for auth
- **Input Validation:** Pydantic schemas
- **SQL Injection Prevention:** SQLAlchemy ORM
- **XSS Protection:** Input sanitization
- **CSRF Protection:** Token validation
- **Suspicious Activity Detection:** Automatic IP blocking

## 🌐 Database Models

Main entities:
- **Users** - User accounts & profiles
- **Expenses** - Transaction records
- **Income** - Income sources
- **Goals** - Financial goals
- **Stocks** - Portfolio holdings
- **Rewards** - Achievements & badges
- **Notifications** - User preferences
- **Portfolios** - Investment portfolios

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd ../frontend
npm test
```

## 🐛 Troubleshooting

### Backend Issues

**Port 8000 already in use:**
```bash
netstat -ano | findstr :8000  # Find process
taskkill /PID <PID> /F        # Kill process
```

**Dependencies conflict:**
```bash
cd backend
pip install -r requirements.txt --upgrade
```

### Frontend Issues

**Port 5173 already in use:**
```bash
npm run dev -- --port 5174
```

**Dependencies issues:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create feature branch: `git checkout -b feature/YourFeature`
3. Commit changes: `git commit -m 'Add YourFeature'`
4. Push: `git push origin feature/YourFeature`
5. Open Pull Request

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details

## 👥 Authors

- **Original Author:** Sumanth Kumar
- **Contributors:** Community

## 📞 Support & Contact

- **Issues:** [GitHub Issues](https://github.com/Charanya-16/Wealthsage/issues)
- **Discussions:** [GitHub Discussions](https://github.com/Charanya-16/Wealthsage/discussions)
- **Email:** contact@wealthsage.app

## 🔗 Links

- [Project Repository](https://github.com/Charanya-16/Wealthsage)
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [React Docs](https://react.dev/)
- [Vite Guide](https://vitejs.dev/)

## ⭐ Show Your Support

If you find this project helpful:
- Star the repository ⭐
- Fork it 🍴
- Share with others 📢
- Contribute improvements 🚀

---

**Built with ❤️ for better financial management**

*Last Updated: January 22, 2026*
