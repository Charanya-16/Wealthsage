from fastapi import FastAPI, HTTPException, Depends, status, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any, List
import os
import logging
from dotenv import load_dotenv
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from security_middleware import (
    security_middleware, 
    rate_limit_auth, 
    rate_limit_api, 
    rate_limit_chatbot,
    rate_limit_stocks,
    rate_limit_admin,
    rate_limit_handler
)
# Import Tavily service
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from tavily_service import tavily_service

# Role-based opportunity category mapping
def get_opportunity_category_for_role(role: str) -> str:
    """Get appropriate opportunity category based on user role"""
    role_lower = role.lower() if role else 'student'
    
    role_category_map = {
        'student': 'Scholarships',
        'professional': 'Investment Opportunities',
        'homemaker': 'Part-time Work',
        'elderly': 'Retirement Planning',
        'elder': 'Retirement Planning',
        'adult': 'Investment Opportunities'
    }
    
    return role_category_map.get(role_lower, 'Scholarships')

# Opportunities service with Tavily integration - NO FALLBACK DATA
async def get_opportunities(category: str):
    """Get opportunities by category using Tavily API - returns error if API fails"""
    # Get real opportunities from Tavily - no fallback
    opportunities = await tavily_service.search_opportunities(category, limit=10)
    
    if not opportunities:
        logger.warning(f"No opportunities found from Tavily for {category}")
        return {
            "category": category,
            "opportunities": [],
            "source": "tavily"
        }
    
    logger.info(f"Successfully fetched {len(opportunities)} opportunities for {category} from Tavily")
    return {
        "category": category,
        "opportunities": opportunities,
        "source": "tavily"
    }

import openai
from database import db
from auth_google import google_oauth, get_current_user, get_current_user_optional, get_current_user_from_session
from email_service import email_service

# In-memory password reset token store: token -> user_id
reset_token_store: Dict[str, str] = {}
from excel_service import excel_service
from income_api import router as income_router
from goals_api import router as goals_router
from expenses_api import router as expenses_router
from stock_api import router as stock_router
from rewards_api import router as rewards_router
from special_income_api import router as special_income_router
from ml_api import router as ml_router

# Load environment variables
load_dotenv()

# Initialize OpenAI
openai.api_key = os.getenv("OPENAI_API_KEY")

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="WealthSage API", version="1.0.0")

# Security
security = HTTPBearer()

# Add rate limiting
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_handler)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add security middleware
app.middleware("http")(security_middleware)

# Pydantic models
class UserSignup(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    role: str = "Student"
    university: Optional[str] = None

class ChatbotRequest(BaseModel):
    message: str
    userRole: str = "student"
    conversationHistory: List[Dict[str, Any]] = []
    financialContext: Optional[Dict[str, Any]] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class EmailRequest(BaseModel):
    user_email: EmailStr
    user_name: str

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str

class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str
    last_name: str
    display_name: str
    role: str
    is_verified: bool
    created_at: str

# Create static directory if it doesn't exist
static_dir = os.path.join(os.path.dirname(__file__), "static")
os.makedirs(static_dir, exist_ok=True)

# Mount static files
app.mount("/static", StaticFiles(directory=static_dir), name="static")

# Include routers
app.include_router(income_router)
app.include_router(goals_router)
app.include_router(expenses_router)
app.include_router(stock_router)
app.include_router(rewards_router)
app.include_router(special_income_router)

# Import and include notifications router
from notifications_api import router as notifications_router
app.include_router(notifications_router, prefix="/api", tags=["notifications"])

# Include ML router
app.include_router(ml_router)

@app.on_event("startup")
async def startup_event():
    """Initialize database on startup"""
    try:
        db.init_database()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
        raise

@app.get("/")
async def read_root():
    """Health check endpoint"""
    return {"message": "WealthSage API is running", "status": "healthy"}

@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    try:
        # Test database connection
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            cursor.fetchone()

        return {
            "status": "healthy",
            "database": "connected",
            "api": "running"
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(status_code=500, detail=f"Service unhealthy: {e}")

@app.post("/api/auth/signup")
@rate_limit_auth()
async def signup(request: Request, user_data: UserSignup):
    """User registration endpoint with Excel export"""
    try:
        # Create user in database
        user = db.create_user({
            'email': user_data.email,
            'password': user_data.password,
            'first_name': user_data.first_name,
            'last_name': user_data.last_name,
            'role': user_data.role,
            'university': user_data.university
        })

        # Export user to Excel
        try:
            excel_file = excel_service.export_user_on_signup(user)
            if excel_file:
                logger.info(f"User {user['email']} exported to Excel: {excel_file}")
        except Exception as excel_error:
            logger.error(f"Excel export failed: {excel_error}")
            # Don't fail signup if Excel export fails

        # Create session
        session_token = db.create_session(user['id'])

        return {
            "message": "User created successfully",
            "user": {
                "id": user['id'],
                "email": user['email'],
                "first_name": user['first_name'],
                "last_name": user['last_name'],
                "role": user['role'],
                "display_name": user.get('display_name', f"{user['first_name']} {user['last_name']}")
            },
            "session_token": session_token
        }

    except Exception as e:
        logger.error(f"Signup error: {e}")
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/auth/login")
@rate_limit_auth()
async def login(request: Request, credentials: UserLogin):
    """User login endpoint"""
    try:
        # Authenticate user
        user = db.authenticate_user(credentials.email, credentials.password)

        if not user:
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password"
            )

        # Create session
        session_token = db.create_session(user['id'])

        return {
            "message": "Login successful",
            "user": {
                "id": user['id'],
                "email": user['email'],
                "first_name": user['first_name'],
                "last_name": user['last_name'],
                "role": user['role'],
                "display_name": user['display_name']
            },
            "session_token": session_token
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {e}")
        raise HTTPException(status_code=500, detail="Login failed")

@app.get("/api/opportunities/{category}")
async def read_opportunities(
    category: str,
    current_user: Optional[Dict[str, Any]] = Depends(get_current_user_optional)
):
    """API endpoint for fetching opportunities using Tavily API
    
    If user is authenticated and category is 'auto', uses role-based category.
    Otherwise uses the provided category.
    """
    try:
        # If category is 'auto', use role-based category if user is authenticated
        # Otherwise fall back to all categories combined
        if category.lower() == 'auto':
            if current_user:
                user_role = current_user.get('role', 'student')
                category = get_opportunity_category_for_role(user_role)
                logger.info(f"Auto-detected category '{category}' for role '{user_role}'")
                return await get_opportunities(category)
            else:
                # Not authenticated - return opportunities from all categories
                logger.info("Auto category requested but user not authenticated, returning all categories")
                categories = ['Scholarships', 'Investment Opportunities', 'Part-time Work', 'Retirement Planning']
                
                # Fetch opportunities from all categories
                all_opportunities = []
                for cat in categories:
                    try:
                        result = await get_opportunities(cat)
                        if result.get('opportunities'):
                            all_opportunities.extend(result['opportunities'])
                    except Exception as e:
                        logger.warning(f"Failed to fetch opportunities for category '{cat}': {e}")
                
                return {
                    "category": "all",
                    "opportunities": all_opportunities,
                    "source": "tavily",
                    "categories_searched": categories
                }
        
        return await get_opportunities(category)
    except Exception as e:
        logger.error(f"Error fetching opportunities: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch opportunities")

@app.get("/api/admin/export-users")
async def export_users():
    """Export all users to Excel file"""
    try:
        excel_file = excel_service.export_users_to_excel()
        if excel_file:
            return {
                "message": "Users exported successfully",
                "file_path": excel_file,
                "download_url": f"/api/admin/download/{os.path.basename(excel_file)}"
            }
        else:
            raise HTTPException(status_code=500, detail="Failed to export users")
    except Exception as e:
        logger.error(f"Error exporting users: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/admin/download/{filename}")
async def download_file(filename: str):
    """Download exported Excel file"""
    try:
        file_path = os.path.join("user_exports", filename)
        if os.path.exists(file_path):
            return FileResponse(
                path=file_path,
                filename=filename,
                media_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
        else:
            raise HTTPException(status_code=404, detail="File not found")
    except Exception as e:
        logger.error(f"Error downloading file: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chatbot")
@rate_limit_chatbot()
async def chatbot(request: Request, chatbot_request: ChatbotRequest):
    """Chatbot endpoint using OpenAI"""
    try:
        # Check if OpenAI API key is configured
        if not openai.api_key:
            logger.warning("OpenAI API key not configured, using fallback response")
            return {
                "response": "I'm currently unable to process your request. Please configure the OpenAI API key in the environment variables.",
                "suggestions": generate_suggestions(chatbot_request.userRole, chatbot_request.message),
                "isFallback": True
            }
        
        # Build context based on user role
        role_context = {
            "student": "You are a financial advisor for students. Focus on budgeting, saving, scholarships, part-time income, and basic financial literacy.",
            "professional": "You are a financial advisor for working professionals. Focus on investment strategies, tax planning, retirement planning, and wealth building.",
            "homemaker": "You are a financial advisor for homemakers. Focus on family budgeting, household expenses, savings strategies, and family financial planning.",
            "elderly": "You are a financial advisor for elderly users. Focus on retirement income, healthcare costs, estate planning, and conservative investment strategies."
        }
        
        system_prompt = role_context.get(chatbot_request.userRole, role_context["student"])
        system_prompt += "\n\nProvide helpful, accurate financial advice. Be encouraging and practical. Keep responses concise but informative."
        system_prompt += "\n\nIMPORTANT: Your responses should vary based on the user's questions. Do not give the same response to different questions."
        
        # Add financial context if available
        if chatbot_request.financialContext:
            financial_context = chatbot_request.financialContext
            context_info = "\n\nUser's Financial Situation:\n"
            
            if financial_context.get('totalIncome'):
                context_info += f"- Total Monthly Income: ₹{financial_context['totalIncome']}\n"
            
            if financial_context.get('totalExpenses'):
                context_info += f"- Total Monthly Expenses: ₹{financial_context['totalExpenses']}\n"
            
            if financial_context.get('totalIncome') and financial_context.get('totalExpenses'):
                savings = financial_context['totalIncome'] - financial_context['totalExpenses']
                savings_percent = (savings / financial_context['totalIncome'] * 100) if financial_context['totalIncome'] > 0 else 0
                context_info += f"- Monthly Savings: ₹{savings} ({savings_percent:.1f}% of income)\n"
            
            if financial_context.get('incomeSources'):
                context_info += f"- Income Sources: {', '.join(financial_context['incomeSources'])}\n"
            
            if financial_context.get('expenseCategories'):
                context_info += f"- Expense Categories: {', '.join(financial_context['expenseCategories'])}\n"
            
            system_prompt += context_info
        
        # Build conversation history for context
        messages = [{"role": "system", "content": system_prompt}]
        
        # Add conversation history (last 10 messages for better context)
        history = chatbot_request.conversationHistory or []
        for msg in history[-10:]:  # Last 10 messages for better context
            msg_type = msg.get("type") or msg.get("role")
            msg_text = msg.get("text") or msg.get("content") or ""
            
            if msg_text:  # Only add non-empty messages
                if msg_type == "user":
                    messages.append({"role": "user", "content": msg_text})
                elif msg_type == "bot" or msg_type == "assistant":
                    messages.append({"role": "assistant", "content": msg_text})
        
        # Add current message
        if chatbot_request.message:
            messages.append({"role": "user", "content": chatbot_request.message})
        
        # Ensure we have at least a user message
        if len(messages) == 1:  # Only system prompt
            logger.warning("No user message provided to chatbot")
            raise HTTPException(status_code=400, detail="Message is required")
        
        # Call OpenAI API
        client = openai.OpenAI(api_key=openai.api_key)
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=500,
            temperature=0.8  # Slightly higher for more varied responses
        )
        
        ai_response = response.choices[0].message.content
        
        # Generate relevant suggestions based on the response
        suggestions = generate_suggestions(chatbot_request.userRole, chatbot_request.message)
        
        logger.info(f"Chatbot response generated for role: {chatbot_request.userRole}, message length: {len(chatbot_request.message)}")
        
        return {
            "response": ai_response,
            "suggestions": suggestions
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chatbot error: {e}", exc_info=True)
        # Return a helpful fallback message
        return {
            "response": "I apologize, but I'm experiencing technical difficulties. Please try again in a moment. If the issue persists, please contact support.",
            "suggestions": generate_suggestions(chatbot_request.userRole if chatbot_request else "student", ""),
            "isFallback": True,
            "error": str(e)
        }

def generate_suggestions(user_role: str, message: str) -> List[str]:
    """Generate relevant suggestions based on user role and message"""
    message_lower = message.lower()
    
    if "budget" in message_lower or "expense" in message_lower:
        return ["Track Expenses", "Set Budget Goals", "Review Spending"]
    elif "save" in message_lower or "saving" in message_lower:
        return ["Emergency Fund", "Savings Goals", "Investment Options"]
    elif "invest" in message_lower or "investment" in message_lower:
        return ["Portfolio Review", "Risk Assessment", "Diversification"]
    elif "debt" in message_lower or "loan" in message_lower:
        return ["Debt Payoff Strategy", "Credit Score", "Debt Consolidation"]
    elif "tax" in message_lower:
        return ["Tax Planning", "Deductions", "Tax-Advantaged Accounts"]
    elif "goal" in message_lower:
        return ["Goal Setting", "Milestone Planning", "Progress Tracking"]
    else:
        # Default suggestions based on role
        if user_role == "student":
            return ["Budgeting Tips", "Scholarships", "Part-time Income", "Student Loans"]
        elif user_role == "professional":
            return ["Investment Strategy", "Tax Planning", "Retirement Planning", "Wealth Building"]
        elif user_role == "homemaker":
            return ["Family Budget", "Household Expenses", "Savings Plan", "Family Goals"]
        elif user_role == "elderly":
            return ["Retirement Income", "Healthcare Planning", "Estate Planning", "Conservative Investing"]
        else:
            return ["Budgeting Tips", "Savings Strategies", "Investment Basics", "Goal Setting"]

# OAuth Authentication Endpoints
@app.get("/api/auth/google/url")
async def get_google_auth_url():
    """Get Google OAuth authorization URL"""
    try:
        auth_url = google_oauth.get_authorization_url()
        return {
            "success": True,
            "auth_url": auth_url
        }
    except Exception as e:
        logger.error(f"Error generating Google auth URL: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate auth URL")

@app.post("/api/auth/google/callback")
async def google_oauth_callback(request: dict):
    """Handle Google OAuth callback"""
    try:
        code = request.get("code")
        if not code:
            raise HTTPException(status_code=400, detail="Authorization code is required")
        
        result = await google_oauth.authenticate_user(code)
        return result
    except Exception as e:
        logger.error(f"Error in Google OAuth callback: {e}")
        raise HTTPException(status_code=500, detail="Authentication failed")

@app.post("/api/auth/logout")
async def logout():
    """Logout user (client should remove token)"""
    return {
        "success": True,
        "message": "Logged out successfully"
    }

# Email Notification Endpoints

@app.post("/api/email/send-welcome")
async def send_welcome_email(request: EmailRequest):
    """Send welcome email to user"""
    try:
        success = email_service.send_welcome_email(request.user_email, request.user_name)
        return {
            "success": success,
            "message": "Welcome email sent" if success else "Failed to send welcome email"
        }
    except Exception as e:
        logger.error(f"Error sending welcome email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send welcome email")

@app.post("/api/email/send-password-reset")
async def send_password_reset_email(user_email: str, reset_token: str, user_name: str):
    """Send password reset email"""
    try:
        success = email_service.send_password_reset_email(user_email, reset_token, user_name)
        return {
            "success": success,
            "message": "Password reset email sent" if success else "Failed to send password reset email"
        }
    except Exception as e:
        logger.error(f"Error sending password reset email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send password reset email")

@app.post("/api/email/send-goal-achievement")
async def send_goal_achievement_email(
    user_email: str,
    user_name: str,
    goal_title: str,
    goal_amount: float
):
    """Send goal achievement notification email"""
    try:
        success = email_service.send_goal_achievement_email(user_email, user_name, goal_title, goal_amount)
        return {
            "success": success,
            "message": "Goal achievement email sent" if success else "Failed to send goal achievement email"
        }
    except Exception as e:
        logger.error(f"Error sending goal achievement email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send goal achievement email")

@app.post("/api/email/send-budget-alert")
async def send_budget_alert_email(
    user_email: str,
    user_name: str,
    category: str,
    spent: float,
    budget: float
):
    """Send budget alert email"""
    try:
        success = email_service.send_budget_alert_email(user_email, user_name, category, spent, budget)
        return {
            "success": success,
            "message": "Budget alert email sent" if success else "No alert needed or failed to send"
        }
    except Exception as e:
        logger.error(f"Error sending budget alert email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send budget alert email")

@app.post("/api/email/send-weekly-summary")
async def send_weekly_summary_email(
    user_email: str,
    user_name: str,
    summary_data: dict
):
    """Send weekly financial summary email"""
    try:
        success = email_service.send_weekly_summary_email(user_email, user_name, summary_data)
        return {
            "success": success,
            "message": "Weekly summary email sent" if success else "Failed to send weekly summary email"
        }
    except Exception as e:
        logger.error(f"Error sending weekly summary email: {e}")
        raise HTTPException(status_code=500, detail="Failed to send weekly summary email")

# Additional API endpoints for missing functionality

@app.get("/api/user/profile")
async def get_user_profile(current_user: dict = Depends(get_current_user_from_session)):
    """Get current user's profile"""
    try:
        import json
        user_id = current_user.get('id')
        user = db.get_user_by_id(user_id)

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Get user profile with preferences
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT preferences FROM user_profiles WHERE user_id = ?
            ''', (user_id,))
            profile_row = cursor.fetchone()
            
            preferences = {}
            if profile_row and profile_row[0]:
                try:
                    preferences = json.loads(profile_row[0]) if isinstance(profile_row[0], str) else profile_row[0]
                except:
                    preferences = {}

        return {
            "success": True,
            "user": {
                "id": user['id'],
                "email": user['email'],
                "first_name": user['first_name'],
                "last_name": user['last_name'],
                "display_name": user.get('display_name') or f"{user['first_name']} {user['last_name']}",
                "role": user['role'],
                "university": user.get('university'),
                "language": preferences.get('language', 'en'),
                "created_at": user.get('created_at')
            }
        }
    except Exception as e:
        logger.error(f"Error fetching user profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch profile")

@app.put("/api/user/profile")
async def update_user_profile(
    profile_data: dict,
    current_user: dict = Depends(get_current_user_from_session)
):
    """Update user profile"""
    try:
        import json
        user_id = current_user.get('id')
        # Update user in database (without university - it's in user_profiles)
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            # Build update query dynamically based on what's provided
            update_fields = []
            update_values = []
            
            if 'first_name' in profile_data:
                update_fields.append('first_name = ?')
                update_values.append(profile_data.get('first_name'))
            
            if 'last_name' in profile_data:
                update_fields.append('last_name = ?')
                update_values.append(profile_data.get('last_name'))
            
            if 'display_name' in profile_data:
                update_fields.append('display_name = ?')
                update_values.append(profile_data.get('display_name'))
            
            if update_fields:
                update_fields.append('updated_at = CURRENT_TIMESTAMP')
                update_values.append(user_id)
                cursor.execute(f'''
                    UPDATE users SET {', '.join(update_fields)}
                    WHERE id = ?
                ''', update_values)
            
            # Update or create user profile (university and preferences)
            university = profile_data.get('university')
            language = profile_data.get('language')
            preferences = {}
            
            # Get existing profile data first
            cursor.execute('''
                SELECT university, preferences FROM user_profiles WHERE user_id = ?
            ''', (user_id,))
            profile_row = cursor.fetchone()
            
            if profile_row:
                # Profile exists - get existing data
                existing_university = profile_row[0] if profile_row[0] else None
                existing_preferences = profile_row[1] if profile_row[1] else '{}'
                
                try:
                    preferences = json.loads(existing_preferences) if isinstance(existing_preferences, str) else existing_preferences
                except:
                    preferences = {}
                
                # Update university if provided, otherwise keep existing
                final_university = university if university is not None else existing_university
                
                # Update language if provided
                if language:
                    preferences['language'] = language
                
                # Update profile
                cursor.execute('''
                    UPDATE user_profiles SET 
                        university = COALESCE(?, university),
                        preferences = ?,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE user_id = ?
                ''', (
                    final_university,
                    json.dumps(preferences),
                    user_id
                ))
            else:
                # Profile doesn't exist - create it
                if language:
                    preferences['language'] = language
                
                cursor.execute('''
                    INSERT INTO user_profiles (user_id, university, preferences, updated_at)
                    VALUES (?, ?, ?, CURRENT_TIMESTAMP)
                ''', (
                    user_id,
                    university if university else None,
                    json.dumps(preferences)
                ))
            
            # Get updated profile data after update
            cursor.execute('''
                SELECT university, preferences FROM user_profiles WHERE user_id = ?
            ''', (user_id,))
            profile_row = cursor.fetchone()
            
            final_university = None
            final_preferences = preferences
            if profile_row:
                final_university = profile_row[0]
                if profile_row[1]:
                    try:
                        final_preferences = json.loads(profile_row[1]) if isinstance(profile_row[1], str) else profile_row[1]
                    except:
                        final_preferences = preferences
            
            conn.commit()

        # Get updated user
        updated_user = db.get_user_by_id(user_id)
        if not updated_user:
            raise HTTPException(status_code=404, detail="User not found")

        return {
            "success": True,
            "message": "Profile updated successfully",
            "user": {
                "id": updated_user['id'],
                "email": updated_user['email'],
                "first_name": updated_user['first_name'],
                "last_name": updated_user['last_name'],
                "display_name": updated_user.get('display_name'),
                "role": updated_user['role'],
                "university": final_university,
                "language": final_preferences.get('language', 'en')
            }
        }
    except Exception as e:
        logger.error(f"Error updating profile: {e}")
        raise HTTPException(status_code=500, detail="Failed to update profile")

@app.get("/api/dashboard/summary")
async def get_dashboard_summary(current_user: dict = Depends(get_current_user_from_session)):
    """Get aggregated dashboard data"""
    try:
        user_id = current_user.get('id')

        # Get all user data
        income_data = db.get_user_income_sources(user_id)
        expenses_data = db.get_user_expenses(user_id)
        goals_data = db.get_user_goals(user_id)
        stocks_data = db.get_user_stock_holdings(user_id)

        # Calculate totals
        total_income = sum(entry.get('amount', 0) for entry in income_data)
        total_expenses = sum(entry.get('amount', 0) for entry in expenses_data)
        net_worth = total_income - total_expenses

        active_goals = len([g for g in goals_data if not g.get('is_completed', False)])
        completed_goals = len([g for g in goals_data if g.get('is_completed', False)])

        # Calculate total investments (simplified - would need current prices)
        total_investments = sum(holding.get('shares', 0) * holding.get('purchase_price', 0) for holding in stocks_data)

        return {
            "success": True,
            "summary": {
                "total_income": total_income,
                "total_expenses": total_expenses,
                "net_worth": net_worth,
                "active_goals": active_goals,
                "completed_goals": completed_goals,
                "total_investments": total_investments,
                "monthly_budget": total_income * 0.8,  # 80% of income as budget
                "budget_utilization": (total_expenses / (total_income * 0.8)) * 100 if total_income > 0 else 0
            }
        }
    except Exception as e:
        logger.error(f"Error fetching dashboard summary: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch dashboard data")

@app.get("/api/notifications")
async def get_notifications(current_user: dict = Depends(get_current_user_from_session)):
    """Get user notifications"""
    try:
        user_id = current_user.get('id')
        # For now, return empty notifications since we don't have a notifications table yet
        # This would be implemented when we add the notifications feature
        return {
            "success": True,
            "notifications": []
        }
    except Exception as e:
        logger.error(f"Error fetching notifications: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch notifications")

@app.post("/api/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user_from_session)
):
    """Mark notification as read"""
    try:
        # For now, just return success since we don't have notifications implemented yet
        return {"success": True, "message": "Notification marked as read"}
    except Exception as e:
        logger.error(f"Error marking notification as read: {e}")
        raise HTTPException(status_code=500, detail="Failed to update notification")

@app.post("/api/auth/change-password")
async def change_password(
    current_password: str,
    new_password: str,
    current_user: dict = Depends(get_current_user_from_session)
):
    """Change user password"""
    try:
        user_id = current_user.get('id')
        user = db.get_user_by_id(user_id)

        if not user:
            raise HTTPException(status_code=404, detail="User not found")

        # Verify current password
        if not db.verify_password(current_password, user.get('password_hash', '')):
            raise HTTPException(status_code=400, detail="Current password is incorrect")

        # Update password
        new_password_hash = db.hash_password(new_password)
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ''', (new_password_hash, user_id))
            conn.commit()

        return {"success": True, "message": "Password changed successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error changing password: {e}")
        raise HTTPException(status_code=500, detail="Failed to change password")

@app.post("/api/auth/forgot-password")
async def forgot_password(request: ForgotPasswordRequest):
    """Send password reset email"""
    try:
        user = db.get_user_by_email(request.email)
        if not user:
            # Don't reveal if email exists
            return {"success": True, "message": "If the email exists, a reset link has been sent"}

        # Generate reset token (simplified for demo)
        import uuid
        reset_token = str(uuid.uuid4())

        # Store mapping token -> user_id in memory (valid until server restarts)
        user_id = str(user.get('id'))
        reset_token_store[reset_token] = user_id

        # Send email with reset link (if email service configured)
        try:
            user_name = user.get('first_name') or user.get('display_name') or user.get('email')
            email_service.send_password_reset_email(user.get('email'), reset_token, user_name)
        except Exception as email_err:
            logger.warning(f"Failed to send reset email to {request.email}: {email_err}")

        # Also log token for debugging (non-production)
        logger.info(f"Password reset token for {request.email}: {reset_token}")

        return {"success": True, "message": "If the email exists, a reset link has been sent"}
    except Exception as e:
        logger.error(f"Error processing forgot password: {e}")
        raise HTTPException(status_code=500, detail="Failed to process request")

@app.post("/api/auth/reset-password")
async def reset_password(request: ResetPasswordRequest):
    """Reset password with token"""
    try:
        # Verify token and find associated user
        if not request.token:
            raise HTTPException(status_code=400, detail="Invalid or expired token")
        user_id = reset_token_store.get(request.token)
        if not user_id:
            raise HTTPException(status_code=400, detail="Invalid or expired token")
        
        hashed_password = db.hash_password(request.new_password)
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ''', (hashed_password, user_id))
            conn.commit()

        # Invalidate the token after use
        try:
            del reset_token_store[request.token]
        except KeyError:
            pass

        return {"success": True, "message": "Password reset successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resetting password: {e}")
        raise HTTPException(status_code=500, detail="Failed to reset password")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)