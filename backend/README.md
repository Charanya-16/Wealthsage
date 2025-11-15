# WealthSage Backend

A comprehensive personal finance management backend built with FastAPI and SQLite.

## 🚀 Features

### Core Functionality
- **User Management**: Registration, authentication, profile management
- **Income Tracking**: Multiple income sources, categorization, statistics
- **Expense Management**: Detailed expense tracking, budgeting, analytics
- **Financial Goals**: Goal setting, progress tracking, completion monitoring
- **Investment Portfolio**: Stock holdings, watchlist, portfolio analytics
- **AI Financial Advisor**: OpenAI-powered chatbot for financial advice

### User Roles
- **Students**: Scholarships, part-time jobs, internships, hackathons
- **Professionals**: Investment strategies, tax planning, retirement planning
- **Homemakers**: Family budgeting, household expense management
- **Elderly**: Conservative investment, healthcare planning, estate planning

### API Endpoints

#### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/google/url` - Google OAuth URL
- `POST /api/auth/google/callback` - Google OAuth callback
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/reset-password` - Password reset

#### Income Management
- `POST /api/income/` - Create income entry
- `GET /api/income/` - Get user income entries
- `PUT /api/income/{id}` - Update income entry
- `DELETE /api/income/{id}` - Delete income entry
- `GET /api/income/stats/{user_id}` - Income statistics

#### Expense Tracking
- `POST /api/expenses/` - Create expense entry
- `GET /api/expenses/` - Get user expenses
- `PUT /api/expenses/{id}` - Update expense
- `DELETE /api/expenses/{id}` - Delete expense
- `GET /api/expenses/stats/{user_id}` - Expense statistics
- `GET /api/expenses/categories/list` - Available categories

#### Financial Goals
- `POST /api/goals/` - Create financial goal
- `GET /api/goals/` - Get user goals
- `PUT /api/goals/{id}` - Update goal
- `DELETE /api/goals/{id}` - Delete goal
- `PATCH /api/goals/{id}/progress` - Update goal progress
- `GET /api/goals/stats/{user_id}` - Goal statistics

#### Stock Portfolio
- `POST /api/stocks/holdings` - Add stock holding
- `GET /api/stocks/holdings` - Get user holdings
- `PUT /api/stocks/holdings/{id}` - Update holding
- `DELETE /api/stocks/holdings/{id}` - Delete holding
- `POST /api/stocks/watchlist` - Add to watchlist
- `GET /api/stocks/watchlist` - Get watchlist
- `DELETE /api/stocks/watchlist/{id}` - Remove from watchlist
- `GET /api/stocks/quote/{symbol}` - Get stock quote
- `GET /api/stocks/portfolio/stats/{user_id}` - Portfolio statistics

#### Dashboard & Analytics
- `GET /api/dashboard/summary` - Dashboard summary
- `GET /api/user/profile` - User profile
- `PUT /api/user/profile` - Update profile
- `GET /api/notifications` - User notifications
- `POST /api/notifications/{id}/read` - Mark notification as read

#### AI Chatbot
- `POST /api/chatbot` - Chat with AI financial advisor

#### Opportunities
- `GET /api/opportunities/{category}` - Get opportunities by category

#### Machine Learning (ML) Features
- `POST /api/ml/expenses/forecast` - Forecast future expenses (requires at least 10 expense records)
- `GET /api/ml/expenses/anomalies` - Detect anomalous spending patterns
- `POST /api/ml/expenses/classify` - Auto-categorize expense from description
- `GET /api/ml/budget/recommendations` - Get ML-based budget recommendations
- `GET /api/ml/goals/{goal_id}/predict` - Predict goal achievement likelihood
- `POST /api/ml/expenses/train-classifier` - Train expense classifier model
- `GET /api/ml/health` - Check ML models health status

#### Admin
- `GET /api/admin/export-users` - Export users to Excel
- `GET /api/admin/download/{filename}` - Download exported file

## 🛠️ Installation

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd WealthSage/backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment**
   ```bash
   cp env.example .env
   # Edit .env file with your configuration
   ```

5. **Initialize database**
   ```bash
   python -c "from database import db; db.init_database(); print('Database initialized')"
   ```

6. **Start the server**
   ```bash
   python start_server.py
   # Or directly: uvicorn app.main:app --reload
   ```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with the following variables:

```env
# Database
DATABASE_URL=sqlite:///wealthsage.db

# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5173/auth/callback

# JWT
JWT_SECRET=your_jwt_secret_key

# Email (Zoho)
ZOHO_EMAIL=your_email@domain.com
ZOHO_APP_PASSWORD=your_app_password

# Stock APIs (Optional)
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_key
FINNHUB_API_KEY=your_finnhub_key
```

### Database Schema

The application uses SQLite with the following main tables:

- `users` - User accounts and profiles
- `user_profiles` - Extended user information
- `user_sessions` - Authentication sessions
- `income_sources` - Income entries
- `expenses` - Expense entries
- `financial_goals` - Financial goals
- `stock_holdings` - Stock portfolio
- `stock_watchlist` - Stock watchlist
- `tax_calculations` - Tax calculations
- `tax_saving_tips` - Tax optimization tips

## 📊 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🧪 Testing

### Health Check
```bash
curl http://localhost:8000/api/health
```

### Test Authentication
```bash
# Register user
curl -X POST "http://localhost:8000/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","first_name":"Test","last_name":"User","role":"Student"}'

# Login
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## 🔒 Security Features

- **Password Hashing**: PBKDF2 with salt
- **JWT Authentication**: Secure token-based auth
- **CORS Protection**: Configurable origins
- **Input Validation**: Pydantic models
- **SQL Injection Protection**: Parameterized queries
- **Rate Limiting**: Configurable request limits

## 📈 Performance

- **Database**: SQLite for development, easily upgradeable to PostgreSQL/MySQL
- **Caching**: Built-in caching for external API calls
- **Async Support**: FastAPI async/await for better performance
- **Connection Pooling**: Efficient database connections

## 🚀 Deployment

### Development
```bash
python start_server.py
```

### Production
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Docker (Optional)
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

## 📝 Logging

Logs are written to the `logs/` directory with the following levels:
- **INFO**: General application flow
- **WARNING**: Non-critical issues
- **ERROR**: Application errors
- **DEBUG**: Detailed debugging information

## 🔄 Database Migrations

The database is automatically initialized on first run. For schema changes:

1. Update the database schema in `database.py`
2. Run the migration script
3. Test the changes

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation at `/docs`
- Review the logs in the `logs/` directory

## 🤖 Machine Learning Features

WealthSage includes powerful ML models for financial predictions and insights:

### Expense Forecasting
Predict future expenses based on historical patterns using Random Forest regression. Requires at least 30 expense records for training.

**Example:**
```bash
curl -X POST "http://localhost:8000/api/ml/expenses/forecast" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"days_ahead": 30}'
```

### Anomaly Detection
Detect unusual spending patterns using Isolation Forest algorithm. Identifies expenses that deviate significantly from normal patterns.

**Example:**
```bash
curl -X GET "http://localhost:8000/api/ml/expenses/anomalies" \
  -H "Authorization: Bearer <token>"
```

### Expense Classification
Auto-categorize expenses from descriptions using TF-IDF vectorization and Naive Bayes classification. Requires at least 20 expense records with descriptions and categories for training.

**Example:**
```bash
curl -X POST "http://localhost:8000/api/ml/expenses/classify" \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"description": "Grocery shopping at supermarket"}'
```

### Budget Recommendations
Get ML-based budget recommendations based on historical spending patterns, income, and financial goals.

**Example:**
```bash
curl -X GET "http://localhost:8000/api/ml/budget/recommendations" \
  -H "Authorization: Bearer <token>"
```

### Goal Achievement Prediction
Predict the likelihood of achieving financial goals based on current savings rate, time remaining, and historical data.

**Example:**
```bash
curl -X GET "http://localhost:8000/api/ml/goals/1/predict" \
  -H "Authorization: Bearer <token>"
```

### Model Training
Train the expense classifier model on your expense data:

```bash
curl -X POST "http://localhost:8000/api/ml/expenses/train-classifier" \
  -H "Authorization: Bearer <token>"
```

### ML Models Location
Trained models are saved in the `cache/` directory:
- `cache/expense_forecaster.pkl` - Expense forecasting model
- `cache/expense_classifier.pkl` - Expense classification model

### Requirements
- Minimum 10 expense records for anomaly detection
- Minimum 20 expense records for classification training
- Minimum 30 expense records for expense forecasting

## 🔮 Roadmap

- [x] Machine learning for financial insights
- [ ] Real-time notifications
- [ ] Advanced analytics and reporting
- [ ] Mobile app API support
- [ ] Third-party integrations (banks, investment platforms)
- [ ] Multi-currency support
- [ ] Advanced tax optimization
- [ ] Social features and sharing