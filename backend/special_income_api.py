"""
Special Income API endpoints for WealthSage
Handles CRUD operations for special income sources (for Homemakers)
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
from database import db
from auth_google import get_current_user_from_session

# Create router
router = APIRouter(prefix="/api/special-income", tags=["special-income"])

# Data models
class SpecialIncomeSource(BaseModel):
    id: Optional[str] = None
    userId: Optional[str] = None  # Will be set from session
    source_name: str
    source_type: str  # DWCRA, SHG, small_business, other
    amount: float
    frequency: str  # daily, weekly, monthly, quarterly, yearly
    description: Optional[str] = None
    status: str = 'active'

class SpecialIncomeResponse(BaseModel):
    id: str
    userId: str
    source_name: str
    source_type: str
    amount: float
    frequency: str
    description: Optional[str] = None
    status: str
    created_at: str
    updated_at: str

def generate_id():
    """Generate unique ID"""
    return str(int(datetime.now().timestamp() * 1000))

@router.post("/", response_model=SpecialIncomeResponse)
async def create_special_income(
    source: SpecialIncomeSource,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Create a new special income source"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Generate ID and timestamp
        source.id = generate_id()
        timestamp = datetime.now().isoformat()
        source.userId = user_id  # Set from session
        
        # Insert into database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            cursor.execute('''
                INSERT INTO special_income_sources (
                    user_id, source_name, source_type, amount, frequency, 
                    description, status, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                source.source_name,
                source.source_type,
                source.amount,
                source.frequency,
                source.description or '',
                source.status,
                timestamp,
                timestamp
            ))
            conn.commit()
        
        # Return the created source
        return SpecialIncomeResponse(
            id=source.id,
            userId=user_id,
            source_name=source.source_name,
            source_type=source.source_type,
            amount=source.amount,
            frequency=source.frequency,
            description=source.description,
            status=source.status,
            created_at=timestamp,
            updated_at=timestamp
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error creating special income source: {e}")
        raise HTTPException(status_code=500, detail="Failed to create special income source")

@router.get("/", response_model=List[SpecialIncomeResponse])
async def get_special_income_sources(
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get all special income sources for authenticated user"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        print(f"Getting special income sources for userId: {user_id}")
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            # Get special income sources directly by user_id
            cursor.execute('''
                SELECT * FROM special_income_sources 
                WHERE user_id = ?
                ORDER BY created_at DESC
            ''', (user_id,))
            
            rows = cursor.fetchall()
            print(f"Found {len(rows)} special income sources")
            
            # Convert to response format
            response = []
            for row in rows:
                # Convert to dict to access with get method
                row_dict = dict(row)
                response.append(SpecialIncomeResponse(
                    id=str(row_dict['id']),
                    userId=row_dict['user_id'],
                    source_name=row_dict['source_name'],
                    source_type=row_dict['source_type'],
                    amount=float(row_dict['amount']),
                    frequency=row_dict['frequency'],
                    description=row_dict.get('description'),
                    status=row_dict['status'],
                    created_at=row_dict['created_at'],
                    updated_at=row_dict['updated_at']
                ))
            
            return response
    
    except Exception as e:
        import traceback
        print(f"Error getting special income sources: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Failed to get special income sources: {str(e)}")

@router.put("/{source_id}", response_model=SpecialIncomeResponse)
async def update_special_income(
    source_id: str,
    source: SpecialIncomeSource,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Update a special income source"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        timestamp = datetime.now().isoformat()
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            # Update the source (verify ownership)
            cursor.execute('''
                UPDATE special_income_sources
                SET source_name = ?, source_type = ?, amount = ?, frequency = ?,
                    description = ?, status = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
            ''', (
                source.source_name,
                source.source_type,
                source.amount,
                source.frequency,
                source.description or '',
                source.status,
                timestamp,
                source_id,
                user_id
            ))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Special income source not found")
            
            conn.commit()
            
            # Get created_at from database
            cursor.execute('SELECT created_at FROM special_income_sources WHERE id = ?', (source_id,))
            row = cursor.fetchone()
            created_at = row[0] if row else timestamp
        
        # Return updated source
        return SpecialIncomeResponse(
            id=source_id,
            userId=user_id,
            source_name=source.source_name,
            source_type=source.source_type,
            amount=source.amount,
            frequency=source.frequency,
            description=source.description,
            status=source.status,
            created_at=created_at,
            updated_at=timestamp
        )
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating special income source: {e}")
        raise HTTPException(status_code=500, detail="Failed to update special income source")

@router.delete("/{source_id}")
async def delete_special_income(
    source_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Delete a special income source"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            # Delete the source (verify ownership)
            cursor.execute('''
                DELETE FROM special_income_sources
                WHERE id = ? AND user_id = ?
            ''', (source_id, user_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Special income source not found")
            
            conn.commit()
        
        return {"message": "Special income source deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting special income source: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete special income source")

