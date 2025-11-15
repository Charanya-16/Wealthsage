"""
Income API endpoints for WealthSage
Handles CRUD operations for user income entries
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from database import db
from auth_google import get_current_user_from_session

# Create router
router = APIRouter(prefix="/api/income", tags=["income"])

# Data models
class IncomeEntry(BaseModel):
    id: Optional[str] = None
    userId: str
    amount: float
    source: str
    type: str  # freelancing, scholarship, hackathon, part-time, other
    date: str
    description: Optional[str] = None
    timestamp: Optional[str] = None
    updatedAt: Optional[str] = None

class IncomeResponse(BaseModel):
    id: str
    userId: str
    amount: float
    source: str
    type: str
    date: str
    description: Optional[str] = None
    timestamp: str
    updatedAt: Optional[str] = None

def generate_id():
    """Generate a unique ID for income entries"""
    return str(int(datetime.now().timestamp() * 1000))

@router.post("/", response_model=IncomeResponse)
async def create_income_entry(
    entry: IncomeEntry,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Create a new income entry"""
    try:
        # Use authenticated user's ID instead of entry.userId
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Generate ID and timestamp
        entry.id = generate_id()
        entry.timestamp = datetime.now().isoformat()
        
        # Insert into database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO income_sources (
                    user_id, source_name, source_type, amount, frequency, 
                    description, status, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                entry.source,
                entry.type,
                entry.amount,
                'one-time',  # Default frequency
                entry.description or '',
                'active',
                entry.timestamp,
                entry.timestamp
            ))
            conn.commit()
        
        # Return response with actual user_id
        response_data = entry.dict()
        response_data['userId'] = str(user_id)
        return IncomeResponse(**response_data)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error creating income entry: {e}")
        raise HTTPException(status_code=500, detail="Failed to create income entry")

@router.get("/", response_model=List[IncomeResponse])
async def get_income_entries(
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get all income entries for the authenticated user"""
    try:
        # Use authenticated user's ID
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        income_data = db.get_user_income_sources(user_id)
        
        # Convert to response format
        entries = []
        for entry in income_data:
            entries.append(IncomeResponse(
                id=str(entry['id']),
                userId=str(entry['user_id']),
                amount=entry['amount'],
                source=entry['source_name'],
                type=entry['source_type'],
                date=entry['created_at'][:10],  # Extract date part
                description=entry.get('description'),
                timestamp=entry['created_at'],
                updatedAt=entry.get('updated_at')
            ))
        
        return entries
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error fetching income entries: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch income entries")

@router.put("/{income_id}", response_model=IncomeResponse)
async def update_income_entry(
    income_id: str,
    entry: IncomeEntry,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Update an existing income entry"""
    try:
        # Use authenticated user's ID
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Update in database - ensure user owns this entry
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE income_sources SET 
                    source_name = ?, source_type = ?, amount = ?, 
                    description = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
            ''', (
                entry.source,
                entry.type,
                entry.amount,
                entry.description or '',
                datetime.now().isoformat(),
                income_id,
                user_id  # Use authenticated user's ID, not entry.userId
            ))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Income entry not found or access denied")
            
            conn.commit()
        
        # Return updated entry
        entry.id = income_id
        entry.userId = str(user_id)
        entry.updatedAt = datetime.now().isoformat()
        return IncomeResponse(**entry.dict())
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating income entry: {e}")
        raise HTTPException(status_code=500, detail="Failed to update income entry")

@router.delete("/{income_id}")
async def delete_income_entry(
    income_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Delete an income entry"""
    try:
        # Use authenticated user's ID
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Delete only if user owns this entry
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                DELETE FROM income_sources 
                WHERE id = ? AND user_id = ?
            ''', (income_id, user_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Income entry not found or access denied")
            
            conn.commit()
        
        return {"message": "Income entry deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting income entry: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete income entry")

@router.get("/stats/{user_id}")
async def get_income_stats(
    user_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get income statistics for a user"""
    try:
        # Verify user can only access their own stats
        authenticated_user_id = current_user.get('id')
        if not authenticated_user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Ensure user can only access their own stats
        try:
            requested_user_id = int(user_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid user ID")
        
        if requested_user_id != authenticated_user_id:
            raise HTTPException(status_code=403, detail="Access denied")
        
        # Get data from database
        income_data = db.get_user_income_sources(authenticated_user_id)
        
        if not income_data:
            return {
                "totalIncome": 0,
                "totalEntries": 0,
                "averageIncome": 0,
                "incomeByType": {},
                "monthlyIncome": 0
            }
        
        # Calculate statistics
        total_income = sum(entry.get('amount', 0) for entry in income_data)
        total_entries = len(income_data)
        average_income = total_income / total_entries if total_entries > 0 else 0
        
        # Income by type
        income_by_type = {}
        for entry in income_data:
            entry_type = entry.get('source_type', 'other')
            income_by_type[entry_type] = income_by_type.get(entry_type, 0) + entry.get('amount', 0)
        
        # Monthly income (last 30 days)
        from datetime import datetime, timedelta
        thirty_days_ago = datetime.now() - timedelta(days=30)
        monthly_entries = [
            entry for entry in income_data 
            if datetime.fromisoformat(entry.get('created_at', '1970-01-01')) >= thirty_days_ago
        ]
        monthly_income = sum(entry.get('amount', 0) for entry in monthly_entries)
        
        return {
            "totalIncome": total_income,
            "totalEntries": total_entries,
            "averageIncome": average_income,
            "incomeByType": income_by_type,
            "monthlyIncome": monthly_income
        }
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error calculating income stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to calculate income statistics")

# Health check endpoint
@router.get("/health")
async def health_check():
    """Health check for income API"""
    return {"status": "healthy", "service": "income_api", "timestamp": datetime.now().isoformat()}