"""
Rewards and Achievements API for WealthSage
Handles user points, achievements, and reward system
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from database import db
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from security_middleware import rate_limit_api
from auth_google import get_current_user_from_session

# Create router
router = APIRouter(prefix="/api/rewards", tags=["rewards"])

# Data models
class Achievement(BaseModel):
    id: str
    title: str
    description: str
    points: int
    category: str
    icon: str
    color: str
    is_unlocked: bool = False
    unlocked_at: Optional[str] = None
    progress: Optional[int] = None

class UserPoints(BaseModel):
    user_id: str
    total_points: int
    level: int
    streak_days: int
    last_activity: str

class RewardClaim(BaseModel):
    achievement_id: str
    user_id: str

# Achievement definitions
ACHIEVEMENTS = {
    "first_goal": {
        "id": "first_goal",
        "title": "First Steps",
        "description": "Complete your first financial goal",
        "points": 100,
        "category": "goals",
        "icon": "👶",
        "color": "from-gray-500 to-gray-600"
    },
    "budget_master": {
        "id": "budget_master",
        "title": "Budget Master",
        "description": "Stay within budget for 3 consecutive months",
        "points": 500,
        "category": "budgeting",
        "icon": "🎯",
        "color": "from-blue-500 to-indigo-600"
    },
    "saver_supreme": {
        "id": "saver_supreme",
        "title": "Saver Supreme",
        "description": "Save $1000 in a single month",
        "points": 750,
        "category": "saving",
        "icon": "💰",
        "color": "from-green-500 to-emerald-600"
    },
    "investment_novice": {
        "id": "investment_novice",
        "title": "Investment Novice",
        "description": "Make your first investment",
        "points": 300,
        "category": "investing",
        "icon": "📈",
        "color": "from-purple-500 to-violet-600"
    },
    "goal_crusher": {
        "id": "goal_crusher",
        "title": "Goal Crusher",
        "description": "Complete 5 financial goals",
        "points": 1000,
        "category": "goals",
        "icon": "🏆",
        "color": "from-orange-500 to-red-600"
    },
    "consistent_saver": {
        "id": "consistent_saver",
        "title": "Consistent Saver",
        "description": "Save money for 30 consecutive days",
        "points": 400,
        "category": "consistency",
        "icon": "📅",
        "color": "from-teal-500 to-cyan-600"
    },
    "debt_destroyer": {
        "id": "debt_destroyer",
        "title": "Debt Destroyer",
        "description": "Pay off $5000 in debt",
        "points": 800,
        "category": "debt",
        "icon": "💳",
        "color": "from-pink-500 to-rose-600"
    },
    "portfolio_diversifier": {
        "id": "portfolio_diversifier",
        "title": "Portfolio Diversifier",
        "description": "Invest in 5 different sectors",
        "points": 600,
        "category": "investing",
        "icon": "🌐",
        "color": "from-indigo-500 to-purple-600"
    },
    "early_bird": {
        "id": "early_bird",
        "title": "Early Bird",
        "description": "Log in for 7 consecutive days",
        "points": 150,
        "category": "engagement",
        "icon": "🐦",
        "color": "from-yellow-500 to-orange-600"
    },
    "financial_guru": {
        "id": "financial_guru",
        "title": "Financial Guru",
        "description": "Achieve all basic achievements",
        "points": 2000,
        "category": "mastery",
        "icon": "🧙‍♂️",
        "color": "from-purple-600 to-pink-600"
    }
}

def init_rewards_tables():
    """Initialize rewards and achievements tables"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        
        # User points table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_points (
                user_id INTEGER PRIMARY KEY,
                total_points INTEGER DEFAULT 0,
                level INTEGER DEFAULT 1,
                streak_days INTEGER DEFAULT 0,
                last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id)
            )
        ''')
        
        # User achievements table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS user_achievements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                achievement_id TEXT,
                unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                points_earned INTEGER,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id),
                UNIQUE(user_id, achievement_id)
            )
        ''')
        
        # Achievement progress table
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS achievement_progress (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                achievement_id TEXT,
                current_progress INTEGER DEFAULT 0,
                target_progress INTEGER,
                last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id),
                UNIQUE(user_id, achievement_id)
            )
        ''')
        
        conn.commit()

def get_user_points(user_id: str) -> Dict[str, Any]:
    """Get user's current points and level"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT total_points, level, streak_days, last_activity
            FROM user_points WHERE user_id = ?
        ''', (user_id,))
        
        result = cursor.fetchone()
        if result:
            return {
                "user_id": user_id,
                "total_points": result[0],
                "level": result[1],
                "streak_days": result[2],
                "last_activity": result[3]
            }
        else:
            # Create new user points record
            cursor.execute('''
                INSERT INTO user_points (user_id, total_points, level, streak_days)
                VALUES (?, 0, 1, 0)
            ''', (user_id,))
            conn.commit()
            return {
                "user_id": user_id,
                "total_points": 0,
                "level": 1,
                "streak_days": 0,
                "last_activity": datetime.now().isoformat()
            }

def update_user_points(user_id: str, points_to_add: int) -> Dict[str, Any]:
    """Update user points and level"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        
        # Get current points
        current_points = get_user_points(user_id)
        new_total = current_points["total_points"] + points_to_add
        new_level = (new_total // 1000) + 1  # Level up every 1000 points
        
        # Update points
        cursor.execute('''
            UPDATE user_points 
            SET total_points = ?, level = ?, updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ?
        ''', (new_total, new_level, user_id))
        
        conn.commit()
        
        return {
            "user_id": user_id,
            "total_points": new_total,
            "level": new_level,
            "points_added": points_to_add
        }

def get_user_achievements(user_id: str) -> List[Dict[str, Any]]:
    """Get user's achievements"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT achievement_id, unlocked_at, points_earned
            FROM user_achievements WHERE user_id = ?
        ''', (user_id,))
        
        unlocked_achievements = {row[0]: row for row in cursor.fetchall()}
        
        achievements = []
        for achievement_id, achievement_data in ACHIEVEMENTS.items():
            is_unlocked = achievement_id in unlocked_achievements
            unlocked_at = unlocked_achievements[achievement_id][1] if is_unlocked else None
            
            achievements.append({
                **achievement_data,
                "is_unlocked": is_unlocked,
                "unlocked_at": unlocked_at,
                "progress": get_achievement_progress(user_id, achievement_id)
            })
        
        return achievements

def get_achievement_progress(user_id: str, achievement_id: str) -> Optional[int]:
    """Get progress for a specific achievement"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute('''
            SELECT current_progress, target_progress
            FROM achievement_progress 
            WHERE user_id = ? AND achievement_id = ?
        ''', (user_id, achievement_id))
        
        result = cursor.fetchone()
        if result:
            return int((result[0] / result[1]) * 100) if result[1] > 0 else 0
        return None

def unlock_achievement(user_id: str, achievement_id: str) -> bool:
    """Unlock an achievement for a user"""
    if achievement_id not in ACHIEVEMENTS:
        return False
    
    achievement = ACHIEVEMENTS[achievement_id]
    
    with db.get_connection() as conn:
        cursor = conn.cursor()
        
        # Check if already unlocked
        cursor.execute('''
            SELECT id FROM user_achievements 
            WHERE user_id = ? AND achievement_id = ?
        ''', (user_id, achievement_id))
        
        if cursor.fetchone():
            return False  # Already unlocked
        
        # Unlock achievement
        cursor.execute('''
            INSERT INTO user_achievements (user_id, achievement_id, points_earned)
            VALUES (?, ?, ?)
        ''', (user_id, achievement_id, achievement["points"]))
        
        # Update user points
        update_user_points(user_id, achievement["points"])
        
        conn.commit()
        return True

def check_goal_achievements(user_id: str, goal_data: Dict[str, Any]):
    """Check and unlock goal-related achievements"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        
        # Check first goal achievement
        cursor.execute('''
            SELECT COUNT(*) FROM financial_goals 
            WHERE user_id = ? AND is_completed = 1
        ''', (user_id,))
        completed_goals = cursor.fetchone()[0]
        
        if completed_goals == 1:
            unlock_achievement(user_id, "first_goal")
        elif completed_goals >= 5:
            unlock_achievement(user_id, "goal_crusher")

def check_budget_achievements(user_id: str, budget_data: Dict[str, Any]):
    """Check and unlock budget-related achievements"""
    # This would check if user stayed within budget for 3 months
    # For now, just a placeholder
    pass

def check_investment_achievements(user_id: str, investment_data: Dict[str, Any]):
    """Check and unlock investment-related achievements"""
    with db.get_connection() as conn:
        cursor = conn.cursor()
        
        # Check first investment
        cursor.execute('''
            SELECT COUNT(*) FROM stock_holdings WHERE user_id = ?
        ''', (user_id,))
        holdings_count = cursor.fetchone()[0]
        
        if holdings_count == 1:
            unlock_achievement(user_id, "investment_novice")

# API Endpoints
@router.get("/achievements")
@rate_limit_api()
async def get_achievements(
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get authenticated user's achievements"""
    try:
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        achievements = get_user_achievements(user_id)
        return {
            "success": True,
            "achievements": achievements,
            "total_achievements": len(achievements),
            "unlocked_count": len([a for a in achievements if a["is_unlocked"]])
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting achievements: {e}")
        raise HTTPException(status_code=500, detail="Failed to get achievements")

@router.get("/points")
@rate_limit_api()
async def get_user_points_endpoint(
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get authenticated user's points and level"""
    try:
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        points_data = get_user_points(user_id)
        return {
            "success": True,
            "points": points_data
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error getting user points: {e}")
        raise HTTPException(status_code=500, detail="Failed to get user points")

@router.post("/claim/{achievement_id}")
@rate_limit_api()
async def claim_achievement(
    request: Request,
    achievement_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Claim an achievement (if unlocked)"""
    try:
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        if achievement_id not in ACHIEVEMENTS:
            raise HTTPException(status_code=404, detail="Achievement not found")
        
        success = unlock_achievement(user_id, achievement_id)
        if success:
            return {
                "success": True,
                "message": f"Achievement '{ACHIEVEMENTS[achievement_id]['title']}' unlocked!",
                "points_earned": ACHIEVEMENTS[achievement_id]["points"]
            }
        else:
            return {
                "success": False,
                "message": "Achievement already unlocked or not eligible"
            }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error claiming achievement: {e}")
        raise HTTPException(status_code=500, detail="Failed to claim achievement")

@router.get("/leaderboard")
@rate_limit_api()
async def get_leaderboard(request: Request, limit: int = 10):
    """Get points leaderboard"""
    try:
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT u.id, u.first_name, u.last_name, up.total_points, up.level
                FROM user_points up
                JOIN users u ON up.user_id = u.id
                ORDER BY up.total_points DESC
                LIMIT ?
            ''', (limit,))
            
            leaderboard = []
            for i, row in enumerate(cursor.fetchall()):
                leaderboard.append({
                    "rank": i + 1,
                    "user_id": row[0],
                    "name": f"{row[1]} {row[2]}",
                    "points": row[3],
                    "level": row[4]
                })
            
            return {
                "success": True,
                "leaderboard": leaderboard
            }
    except Exception as e:
        print(f"Error getting leaderboard: {e}")
        raise HTTPException(status_code=500, detail="Failed to get leaderboard")

@router.post("/check-achievements/{user_id}")
@rate_limit_api()
async def check_achievements(request: Request, user_id: str, category: str = "all"):
    """Check and unlock achievements for a user"""
    try:
        unlocked_achievements = []
        
        if category == "all" or category == "goals":
            # Check goal achievements
            check_goal_achievements(user_id, {})
        
        if category == "all" or category == "investments":
            # Check investment achievements
            check_investment_achievements(user_id, {})
        
        if category == "all" or category == "budget":
            # Check budget achievements
            check_budget_achievements(user_id, {})
        
        return {
            "success": True,
            "message": "Achievement check completed",
            "unlocked_achievements": unlocked_achievements
        }
    except Exception as e:
        print(f"Error checking achievements: {e}")
        raise HTTPException(status_code=500, detail="Failed to check achievements")

# Initialize tables on import
init_rewards_tables()

