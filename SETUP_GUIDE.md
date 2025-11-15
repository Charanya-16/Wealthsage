# WealthSage Setup Guide

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

### 2. Environment Configuration

Copy the example environment file and configure it:

```bash
cp env.example .env
```

Edit `.env` with your API keys:

```env
# Required for basic functionality
OPENAI_API_KEY=your-openai-api-key-here

# Google OAuth (Optional but recommended)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Stock Market Data (Choose one)
ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
# OR use Yahoo Finance (free, no API key needed)

# Redis for rate limiting (Optional - will use memory if not available)
REDIS_URL=redis://localhost:6379
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

### 4. Start the Application

**Backend:**
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Frontend:**
```bash
cd frontend
npm run dev
```

## 🔧 API Key Setup

### OpenAI API Key
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add it to your `.env` file

### Google OAuth Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:5173/auth/callback`
6. Copy Client ID and Secret to `.env`

### Alpha Vantage API (Optional)
1. Go to [Alpha Vantage](https://www.alphavantage.co/support/#api-key)
2. Get free API key (5 calls/minute, 500 calls/day)
3. Add to `.env` file

## 🎯 Features Implemented

### ✅ Authentication & Security
- **Rate Limiting**: 100 requests/hour per IP, 10/minute for auth
- **Google OAuth**: Complete integration with frontend
- **Security Headers**: XSS protection, CSRF protection, etc.
- **Suspicious Activity Detection**: Automatic IP blocking

### ✅ Real-time Stock Data
- **Yahoo Finance Integration**: Free, no API key needed
- **Alpha Vantage Fallback**: For better data quality
- **Caching**: 15-minute cache to reduce API calls
- **Error Handling**: Graceful fallback to mock data

### ✅ Stock Recommendations
- **Rule-based Engine**: Personalized based on user role and risk profile
- **Sector Analysis**: Diversification recommendations
- **Risk Profiling**: Conservative, Moderate, Aggressive
- **Trending Stocks**: Real-time trending analysis

### ✅ Reward System
- **Achievement System**: 10 different achievements
- **Points & Levels**: Automatic level progression
- **Goal Integration**: Automatic achievement unlocking
- **Leaderboard**: Points-based ranking system

### ✅ Enhanced Chatbot
- **OpenAI Integration**: GPT-3.5-turbo with role-based prompts
- **Conversation History**: Context-aware responses
- **Role-specific Advice**: Different advice for students, professionals, etc.

### ✅ Profile Management
- **Complete Profile System**: View, edit, update profile
- **Password Management**: Change password functionality
- **User Data**: Comprehensive user information storage

## 🔍 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/google/url` - Get Google OAuth URL
- `POST /api/auth/google/callback` - Handle Google OAuth callback

### Stock Market
- `GET /api/stocks/quote/{symbol}` - Get stock quote
- `GET /api/stocks/recommendations/{user_id}` - Get personalized recommendations
- `GET /api/stocks/trending` - Get trending stocks
- `GET /api/stocks/sector-analysis` - Get sector performance

### Rewards & Achievements
- `GET /api/rewards/achievements/{user_id}` - Get user achievements
- `GET /api/rewards/points/{user_id}` - Get user points
- `POST /api/rewards/claim/{achievement_id}` - Claim achievement
- `GET /api/rewards/leaderboard` - Get points leaderboard

### Goals (Enhanced)
- `POST /api/goals/` - Create goal
- `PATCH /api/goals/{id}/progress` - Update goal progress (triggers achievements)
- `GET /api/goals/` - Get user goals

## 🎮 Demo Accounts

The application includes demo accounts for testing:

- **Student**: `student.demo@wealthsage.com` / `StudentPass123!`
- **Professional**: `professional.demo@wealthsage.com` / `ProfessionalPass123!`
- **Homemaker**: `homemaker.demo@wealthsage.com` / `HomemakerPass123!`
- **Elderly**: `elderly.demo@wealthsage.com` / `ElderlyPass123!`

## 🚨 Troubleshooting

### Common Issues

1. **"Rate limit exceeded"**
   - Wait a few minutes or restart the server
   - Check if Redis is running (optional)

2. **Stock data not loading**
   - Check internet connection
   - Verify Alpha Vantage API key (if using)
   - Yahoo Finance should work without API key

3. **Google OAuth not working**
   - Verify Google OAuth credentials in `.env`
   - Check redirect URI matches exactly
   - Ensure Google+ API is enabled

4. **Chatbot not responding**
   - Verify OpenAI API key in `.env`
   - Check API key has sufficient credits

### Logs

Check backend logs for detailed error information:
```bash
cd backend
python -m uvicorn app.main:app --reload --log-level debug
```

## 🔄 Next Steps

### Phase 2 Enhancements (Optional)
1. **ML-based Recommendations**: Implement scikit-learn models
2. **Agentic AI**: Add LangChain agents for autonomous financial advice
3. **Phone OTP**: Add SMS authentication
4. **Advanced Analytics**: More sophisticated portfolio analysis

### Production Deployment
1. Set up production database (PostgreSQL)
2. Configure production Redis instance
3. Set up proper SSL certificates
4. Configure production environment variables
5. Set up monitoring and logging

## 📊 Performance

- **Rate Limits**: Configurable per endpoint type
- **Caching**: 15-minute stock price cache
- **Database**: SQLite for development, PostgreSQL for production
- **Security**: Multiple layers of protection

## 🎯 Achievement System

The reward system includes these achievements:

1. **First Steps** (100 pts) - Complete first goal
2. **Budget Master** (500 pts) - Stay within budget 3 months
3. **Saver Supreme** (750 pts) - Save $1000 in one month
4. **Investment Novice** (300 pts) - Make first investment
5. **Goal Crusher** (1000 pts) - Complete 5 goals
6. **Consistent Saver** (400 pts) - Save for 30 consecutive days
7. **Debt Destroyer** (800 pts) - Pay off $5000 in debt
8. **Portfolio Diversifier** (600 pts) - Invest in 5 sectors
9. **Early Bird** (150 pts) - Log in 7 consecutive days
10. **Financial Guru** (2000 pts) - Achieve all basic achievements

## 🎉 Success!

Your WealthSage application now includes:
- ✅ Complete authentication system with Google OAuth
- ✅ Real-time stock data and recommendations
- ✅ Comprehensive reward and achievement system
- ✅ Enhanced security with rate limiting
- ✅ Role-based AI chatbot
- ✅ Full profile management

The application is ready for testing and further development!

