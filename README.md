# WealthSage - Personal Finance Management Platform

A comprehensive personal finance management application built with React and FastAPI.

## 📁 Project Structure

```
WealthSage/
├── backend/          # FastAPI backend server
└── frontend/         # React frontend application
```

## 🚀 Quick Start

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### One-Command Start
```bash
# Unix/Linux/macOS
cd backend && ./start-dev.sh

# Windows
cd backend && start-dev.bat
```

## 📚 Documentation

- **Backend Documentation**: See `backend/README.md`
- **API Documentation**: http://localhost:8000/docs (when backend is running)
- **Frontend**: http://localhost:5173 (when frontend is running)

## 🔧 Configuration

1. Copy `backend/.env.example` to `backend/.env`
2. Edit `backend/.env` with your API keys and configuration
3. See `backend/README.md` for detailed setup instructions

## 🎯 Features

- Income and expense tracking
- Investment portfolio management
- Budget planning and monitoring
- Savings goals with progress tracking
- Real-time stock market data
- Role-based dashboards
- AI-powered financial advice
- Gamification and rewards system

## 📖 More Information

For detailed documentation, setup instructions, and feature descriptions, see the README files in each directory:
- `backend/README.md` - Backend setup and API documentation
- `frontend/` - Frontend application (see package.json for scripts)

---

**WealthSage** - Empowering your financial journey! 💰✨
