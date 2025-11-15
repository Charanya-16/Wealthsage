"""
Goals API endpoints for WealthSage
Handles CRUD operations for user financial goals
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
from database import db
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from rewards_api import check_goal_achievements
from auth_google import get_current_user_from_session

# Create router
router = APIRouter(prefix="/api/goals", tags=["goals"])

# Data models
class GoalEntry(BaseModel):
    id: Optional[str] = None
    userId: Optional[str] = None  # Will be set from session
    title: str
    description: Optional[str] = None
    targetAmount: float
    currentAmount: float = 0.0
    targetDate: Optional[str] = None
    category: str = "savings"  # savings, education, emergency, investment, purchase, travel, other
    priority: str = "medium"  # low, medium, high
    isCompleted: bool = False
    timestamp: Optional[str] = None
    updatedAt: Optional[str] = None

class GoalResponse(BaseModel):
    id: str
    userId: str
    title: str
    description: Optional[str] = None
    targetAmount: float
    currentAmount: float
    targetDate: Optional[str] = None
    category: str
    priority: str
    isCompleted: bool
    timestamp: str
    updatedAt: Optional[str] = None
    progress: float  # Calculated field
    daysRemaining: Optional[int] = None  # Calculated field

def generate_id():
    """Generate a unique ID for goal entries"""
    return str(int(datetime.now().timestamp() * 1000))

def calculate_progress(current_amount: float, target_amount: float) -> float:
    """Calculate progress percentage"""
    if target_amount == 0:
        return 0.0
    return min((current_amount / target_amount) * 100, 100.0)

def calculate_days_remaining(target_date: Optional[str]) -> Optional[int]:
    """Calculate days remaining until target date"""
    if not target_date:
        return None
    
    try:
        target = datetime.fromisoformat(target_date)
        today = datetime.now()
        diff = target - today
        return diff.days
    except:
        return None

def create_goal_response(goal_data: dict) -> GoalResponse:
    """Create a GoalResponse with calculated fields"""
    progress = calculate_progress(goal_data.get('current_amount', 0), goal_data.get('target_amount', 0))
    days_remaining = calculate_days_remaining(goal_data.get('target_date'))
    
    return GoalResponse(
        id=str(goal_data['id']),
        userId=str(goal_data['user_id']),
        title=goal_data['goal_name'],
        description=goal_data.get('description'),
        targetAmount=goal_data['target_amount'],
        currentAmount=goal_data.get('current_amount', 0),
        targetDate=goal_data.get('target_date'),
        category=goal_data.get('category', 'savings'),
        priority=goal_data.get('priority', 'medium'),
        isCompleted=goal_data.get('is_completed', False),
        timestamp=goal_data['created_at'],
        updatedAt=goal_data.get('updated_at'),
        progress=progress,
        daysRemaining=days_remaining
    )

@router.post("/", response_model=GoalResponse)
async def create_goal(
    goal: GoalEntry,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Create a new financial goal"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Generate ID and timestamp
        goal.id = generate_id()
        goal.timestamp = datetime.now().isoformat()
        goal.userId = user_id  # Set from session
        
        # Insert into database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO financial_goals (
                    user_id, goal_name, target_amount, current_amount, 
                    target_date, category, description, is_completed, 
                    created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                goal.title,
                goal.targetAmount,
                goal.currentAmount,
                goal.targetDate,
                goal.category,
                goal.description or '',
                goal.isCompleted,
                goal.timestamp,
                goal.timestamp
            ))
            conn.commit()
        
        # Return goal with calculated fields
        goal_dict = goal.dict()
        goal_dict['id'] = goal.id
        goal_dict['user_id'] = user_id
        goal_dict['goal_name'] = goal.title
        goal_dict['target_amount'] = goal.targetAmount
        goal_dict['current_amount'] = goal.currentAmount
        goal_dict['target_date'] = goal.targetDate
        goal_dict['category'] = goal.category
        goal_dict['priority'] = goal.priority
        goal_dict['is_completed'] = goal.isCompleted
        goal_dict['created_at'] = goal.timestamp
        goal_dict['updated_at'] = goal.timestamp
        
        return create_goal_response(goal_dict)
    
    except Exception as e:
        print(f"Error creating goal: {e}")
        raise HTTPException(status_code=500, detail="Failed to create goal")

@router.get("/", response_model=List[GoalResponse])
async def get_goals(
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get all goals for authenticated user"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        goals_data = db.get_user_goals(user_id)
        
        # Convert to response format
        goals = []
        for goal in goals_data:
            goals.append(create_goal_response(goal))
        
        # Sort by priority (high, medium, low) then by created date
        priority_order = {'high': 3, 'medium': 2, 'low': 1}
        goals.sort(key=lambda x: (
            priority_order.get(x.priority, 2),
            x.timestamp
        ), reverse=True)
        
        return goals
    
    except Exception as e:
        print(f"Error fetching goals: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch goals")

@router.get("/{goal_id}", response_model=GoalResponse)
async def get_goal(goal_id: str):
    """Get a specific goal by ID"""
    try:
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT * FROM financial_goals WHERE id = ?
            ''', (goal_id,))
            
            goal = cursor.fetchone()
            if not goal:
                raise HTTPException(status_code=404, detail="Goal not found")
            
            return create_goal_response(dict(goal))
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching goal: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch goal")

@router.put("/{goal_id}", response_model=GoalResponse)
async def update_goal(
    goal_id: str,
    goal: GoalEntry,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Update an existing goal"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        goal.userId = user_id  # Set from session
        
        # Update in database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE financial_goals SET 
                    goal_name = ?, target_amount = ?, current_amount = ?, 
                    target_date = ?, category = ?, description = ?, 
                    is_completed = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
            ''', (
                goal.title,
                goal.targetAmount,
                goal.currentAmount,
                goal.targetDate,
                goal.category,
                goal.description or '',
                goal.currentAmount >= goal.targetAmount,  # Auto-complete if target reached
                datetime.now().isoformat(),
                goal_id,
                user_id
            ))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Goal not found")
            
            conn.commit()
        
        # Return updated goal
        goal.id = goal_id
        goal.updatedAt = datetime.now().isoformat()
        goal.isCompleted = goal.currentAmount >= goal.targetAmount
        
        goal_dict = goal.dict()
        goal_dict['user_id'] = goal.userId
        goal_dict['goal_name'] = goal.title
        goal_dict['target_amount'] = goal.targetAmount
        goal_dict['current_amount'] = goal.currentAmount
        goal_dict['target_date'] = goal.targetDate
        goal_dict['category'] = goal.category
        goal_dict['priority'] = goal.priority
        goal_dict['is_completed'] = goal.isCompleted
        goal_dict['created_at'] = goal.timestamp
        goal_dict['updated_at'] = goal.updatedAt
        
        return create_goal_response(goal_dict)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating goal: {e}")
        raise HTTPException(status_code=500, detail="Failed to update goal")

@router.delete("/{goal_id}")
async def delete_goal(
    goal_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Delete a goal"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                DELETE FROM financial_goals WHERE id = ? AND user_id = ?
            ''', (goal_id, user_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Goal not found")
            
            conn.commit()
        
        return {"message": "Goal deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting goal: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete goal")

@router.patch("/{goal_id}/progress")
async def update_goal_progress(goal_id: str, currentAmount: float):
    """Update the current amount for a goal"""
    try:
        # Update in database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE financial_goals SET 
                    current_amount = ?, updated_at = ?, 
                    is_completed = CASE WHEN ? >= target_amount THEN 1 ELSE 0 END
                WHERE id = ?
            ''', (currentAmount, datetime.now().isoformat(), currentAmount, goal_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Goal not found")
            
            conn.commit()
        
        # Get updated goal
        cursor.execute('''
            SELECT * FROM financial_goals WHERE id = ?
        ''', (goal_id,))
        
        goal = cursor.fetchone()
        if not goal:
            raise HTTPException(status_code=404, detail="Goal not found")
        
        goal_dict = dict(goal)
        
        # Check if goal was just completed and trigger achievement check
        if goal_dict.get('is_completed') == 1:
            check_goal_achievements(goal_dict['user_id'], goal_dict)
        
        return create_goal_response(goal_dict)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating goal progress: {e}")
        raise HTTPException(status_code=500, detail="Failed to update goal progress")

@router.get("/stats")
async def get_goals_stats(
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get goals statistics for authenticated user"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        goals_data = db.get_user_goals(user_id)
        
        if not goals_data:
            return {
                "totalGoals": 0,
                "completedGoals": 0,
                "totalTargetAmount": 0,
                "totalCurrentAmount": 0,
                "goalsByCategory": {},
                "goalsByPriority": {},
                "averageProgress": 0
            }
        
        # Calculate statistics
        total_goals = len(goals_data)
        completed_goals = sum(1 for goal in goals_data if goal.get('is_completed', False))
        total_target_amount = sum(goal.get('target_amount', 0) for goal in goals_data)
        total_current_amount = sum(goal.get('current_amount', 0) for goal in goals_data)
        
        # Goals by category
        goals_by_category = {}
        for goal in goals_data:
            category = goal.get('category', 'other')
            goals_by_category[category] = goals_by_category.get(category, 0) + 1
        
        # Goals by priority
        goals_by_priority = {}
        for goal in goals_data:
            priority = goal.get('priority', 'medium')
            goals_by_priority[priority] = goals_by_priority.get(priority, 0) + 1
        
        # Average progress
        total_progress = sum(
            calculate_progress(goal.get('current_amount', 0), goal.get('target_amount', 0))
            for goal in goals_data
        )
        average_progress = total_progress / total_goals if total_goals > 0 else 0
        
        return {
            "totalGoals": total_goals,
            "completedGoals": completed_goals,
            "totalTargetAmount": total_target_amount,
            "totalCurrentAmount": total_current_amount,
            "goalsByCategory": goals_by_category,
            "goalsByPriority": goals_by_priority,
            "averageProgress": average_progress
        }
    
    except Exception as e:
        print(f"Error calculating goals stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to calculate goals statistics")

# Health check endpoint
@router.get("/health")
async def health_check():
    """Health check for goals API"""
    return {"status": "healthy", "service": "goals_api", "timestamp": datetime.now().isoformat()}