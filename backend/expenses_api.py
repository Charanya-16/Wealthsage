"""
Expenses API endpoints for WealthSage
Handles CRUD operations for user expense tracking
"""

from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
from database import db
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from auth_google import get_current_user_from_session

# Create router
router = APIRouter(prefix="/api/expenses", tags=["expenses"])

# Data models
class ExpenseEntry(BaseModel):
    id: Optional[str] = None
    userId: Optional[str] = None  # Will be set from session
    amount: float
    description: str
    category: str  # food, transportation, entertainment, education, healthcare, shopping, utilities, other
    date: str
    paymentMethod: str = "cash"  # cash, card, digital, other
    isRecurring: bool = False
    recurringFrequency: Optional[str] = None  # daily, weekly, monthly, yearly
    tags: Optional[List[str]] = None
    timestamp: Optional[str] = None
    updatedAt: Optional[str] = None

class ExpenseResponse(BaseModel):
    id: str
    userId: str
    amount: float
    description: str
    category: str
    date: str
    paymentMethod: str
    isRecurring: bool
    recurringFrequency: Optional[str] = None
    tags: Optional[List[str]] = None
    timestamp: str
    updatedAt: Optional[str] = None

def generate_id():
    """Generate a unique ID for expense entries"""
    return str(int(datetime.now().timestamp() * 1000))

@router.post("/", response_model=ExpenseResponse)
async def create_expense(
    expense: ExpenseEntry,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Create a new expense entry"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Generate ID and timestamp
        expense.id = generate_id()
        expense.timestamp = datetime.now().isoformat()
        expense.userId = user_id  # Set from session
        
        # Insert into database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO expenses (
                    user_id, description, amount, category, date, 
                    payment_method, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                expense.description,
                expense.amount,
                expense.category,
                expense.date,
                expense.paymentMethod,
                f"Recurring: {expense.isRecurring}, Tags: {expense.tags or []}",
                expense.timestamp,
                expense.timestamp
            ))
            conn.commit()
        
        return ExpenseResponse(**expense.dict())
    
    except Exception as e:
        print(f"Error creating expense: {e}")
        raise HTTPException(status_code=500, detail="Failed to create expense")

@router.get("/", response_model=List[ExpenseResponse])
async def get_expenses(
    category: Optional[str] = Query(None),
    startDate: Optional[str] = Query(None),
    endDate: Optional[str] = Query(None),
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get all expenses for authenticated user with optional filtering"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        expenses_data = db.get_user_expenses(user_id)
        
        # Apply filters
        filtered_expenses = expenses_data
        
        if category:
            filtered_expenses = [e for e in filtered_expenses if e.get('category') == category]
        
        if startDate:
            filtered_expenses = [e for e in filtered_expenses if e.get('date') >= startDate]
        
        if endDate:
            filtered_expenses = [e for e in filtered_expenses if e.get('date') <= endDate]
        
        # Convert to response format
        entries = []
        for expense in filtered_expenses:
            entries.append(ExpenseResponse(
                id=str(expense['id']),
                userId=str(expense['user_id']),
                amount=expense['amount'],
                description=expense['description'],
                category=expense['category'],
                date=expense['date'],
                paymentMethod=expense.get('payment_method', 'cash'),
                isRecurring=False,  # Default value
                recurringFrequency=None,
                tags=None,
                timestamp=expense['created_at'],
                updatedAt=expense.get('updated_at')
            ))
        
        return entries
    
    except Exception as e:
        print(f"Error fetching expenses: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch expenses")

@router.get("/{expense_id}", response_model=ExpenseResponse)
async def get_expense(expense_id: str):
    """Get a specific expense by ID"""
    try:
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT * FROM expenses WHERE id = ?
            ''', (expense_id,))
            
            expense = cursor.fetchone()
            if not expense:
                raise HTTPException(status_code=404, detail="Expense not found")
            
            return ExpenseResponse(
                id=str(expense['id']),
                userId=str(expense['user_id']),
                amount=expense['amount'],
                description=expense['description'],
                category=expense['category'],
                date=expense['date'],
                paymentMethod=expense.get('payment_method', 'cash'),
                isRecurring=False,
                recurringFrequency=None,
                tags=None,
                timestamp=expense['created_at'],
                updatedAt=expense.get('updated_at')
            )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching expense: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch expense")

@router.put("/{expense_id}", response_model=ExpenseResponse)
async def update_expense(
    expense_id: str,
    expense: ExpenseEntry,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Update an existing expense"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        expense.userId = user_id  # Set from session
        
        # Update in database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE expenses SET 
                    description = ?, amount = ?, category = ?, 
                    date = ?, payment_method = ?, notes = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
            ''', (
                expense.description,
                expense.amount,
                expense.category,
                expense.date,
                expense.paymentMethod,
                f"Recurring: {expense.isRecurring}, Tags: {expense.tags or []}",
                datetime.now().isoformat(),
                expense_id,
                user_id
            ))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Expense not found")
            
            conn.commit()
        
        # Return updated expense
        expense.id = expense_id
        expense.updatedAt = datetime.now().isoformat()
        return ExpenseResponse(**expense.dict())
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating expense: {e}")
        raise HTTPException(status_code=500, detail="Failed to update expense")

@router.delete("/{expense_id}")
async def delete_expense(
    expense_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Delete an expense"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                DELETE FROM expenses WHERE id = ? AND user_id = ?
            ''', (expense_id, user_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Expense not found")
            
            conn.commit()
        
        return {"message": "Expense deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting expense: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete expense")

@router.get("/stats")
async def get_expenses_stats(
    period: str = Query("month"),
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get expenses statistics for authenticated user"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        expenses_data = db.get_user_expenses(user_id)
        
        if not expenses_data:
            return {
                "totalExpenses": 0,
                "totalAmount": 0,
                "averageExpense": 0,
                "expensesByCategory": {},
                "expensesByPaymentMethod": {},
                "monthlyExpenses": 0,
                "weeklyExpenses": 0,
                "dailyExpenses": 0
            }
        
        # Calculate date range based on period
        from datetime import datetime, timedelta
        today = datetime.now()
        
        if period == "week":
            start_date = today - timedelta(days=7)
        elif period == "month":
            start_date = today - timedelta(days=30)
        elif period == "year":
            start_date = today - timedelta(days=365)
        else:
            start_date = today - timedelta(days=30)  # Default to month
        
        # Filter expenses by period
        period_expenses = [
            expense for expense in expenses_data
            if datetime.fromisoformat(expense.get('date', '1970-01-01')) >= start_date
        ]
        
        # Calculate statistics
        total_expenses = len(period_expenses)
        total_amount = sum(expense.get('amount', 0) for expense in period_expenses)
        average_expense = total_amount / total_expenses if total_expenses > 0 else 0
        
        # Expenses by category
        expenses_by_category = {}
        for expense in period_expenses:
            category = expense.get('category', 'other')
            expenses_by_category[category] = expenses_by_category.get(category, 0) + expense.get('amount', 0)
        
        # Expenses by payment method
        expenses_by_payment_method = {}
        for expense in period_expenses:
            method = expense.get('payment_method', 'cash')
            expenses_by_payment_method[method] = expenses_by_payment_method.get(method, 0) + expense.get('amount', 0)
        
        # Calculate different time period totals
        # Monthly expenses (last 30 days)
        monthly_start = today - timedelta(days=30)
        monthly_expenses = sum(
            expense.get('amount', 0) for expense in expenses_data
            if datetime.fromisoformat(expense.get('date', '1970-01-01')) >= monthly_start
        )
        
        # Weekly expenses (last 7 days)
        weekly_start = today - timedelta(days=7)
        weekly_expenses = sum(
            expense.get('amount', 0) for expense in expenses_data
            if datetime.fromisoformat(expense.get('date', '1970-01-01')) >= weekly_start
        )
        
        # Daily expenses (today)
        today_str = today.strftime('%Y-%m-%d')
        daily_expenses = sum(
            expense.get('amount', 0) for expense in expenses_data
            if expense.get('date') == today_str
        )
        
        return {
            "totalExpenses": total_expenses,
            "totalAmount": total_amount,
            "averageExpense": average_expense,
            "expensesByCategory": expenses_by_category,
            "expensesByPaymentMethod": expenses_by_payment_method,
            "monthlyExpenses": monthly_expenses,
            "weeklyExpenses": weekly_expenses,
            "dailyExpenses": daily_expenses
        }
    
    except Exception as e:
        print(f"Error calculating expenses stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to calculate expenses statistics")

@router.get("/categories/list")
async def get_expense_categories():
    """Get list of available expense categories"""
    return {
        "categories": [
            {"value": "food", "label": "Food & Dining", "icon": "🍽️"},
            {"value": "transportation", "label": "Transportation", "icon": "🚗"},
            {"value": "entertainment", "label": "Entertainment", "icon": "🎬"},
            {"value": "education", "label": "Education", "icon": "📚"},
            {"value": "healthcare", "label": "Healthcare", "icon": "🏥"},
            {"value": "shopping", "label": "Shopping", "icon": "🛍️"},
            {"value": "utilities", "label": "Utilities", "icon": "⚡"},
            {"value": "housing", "label": "Housing", "icon": "🏠"},
            {"value": "other", "label": "Other", "icon": "📝"}
        ]
    }

# Health check endpoint
@router.get("/health")
async def health_check():
    """Health check for expenses API"""
    return {"status": "healthy", "service": "expenses_api", "timestamp": datetime.now().isoformat()}