from fastapi import APIRouter, HTTPException, Query
from database import db
from typing import List, Optional
from datetime import datetime, timedelta
import json

router = APIRouter()

# Dependency to get current user (simplified for demo)
def get_current_user_id():
    # In a real implementation, this would extract user ID from JWT token
    return "5"  # Demo user ID

@router.get("/notifications")
async def get_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    read: Optional[bool] = None,
    type: Optional[str] = None,
    user_id: str = "5"  # Demo user ID
):
    """Get notifications for the current user"""
    try:
        # For demo purposes, return mock notifications
        mock_notifications = [
            {
                "id": 1,
                "title": "Goal Achieved!",
                "message": "You've reached your savings goal of ₹5,000",
                "type": "success",
                "read": False,
                "priority": "high",
                "timestamp": (datetime.now() - timedelta(hours=2)).isoformat(),
                "metadata": {}
            },
            {
                "id": 2,
                "title": "New Opportunity",
                "message": "3 new scholarships available",
                "type": "info",
                "read": False,
                "priority": "medium",
                "timestamp": (datetime.now() - timedelta(hours=5)).isoformat(),
                "metadata": {}
            },
            {
                "id": 3,
                "title": "Budget Alert",
                "message": "You've used 80% of your monthly budget",
                "type": "warning",
                "read": True,
                "priority": "high",
                "timestamp": (datetime.now() - timedelta(days=1)).isoformat(),
                "metadata": {}
            },
            {
                "id": 4,
                "title": "Income Added",
                "message": "Added ₹2,500 from freelance project",
                "type": "success",
                "read": True,
                "priority": "low",
                "timestamp": (datetime.now() - timedelta(days=3)).isoformat(),
                "metadata": {}
            },
            {
                "id": 5,
                "title": "Stock Alert",
                "message": "Your stock portfolio gained 5% today",
                "type": "info",
                "read": False,
                "priority": "medium",
                "timestamp": (datetime.now() - timedelta(days=7)).isoformat(),
                "metadata": {}
            }
        ]
        
        # Apply filters
        filtered_notifications = mock_notifications
        
        if read is not None:
            filtered_notifications = [n for n in filtered_notifications if n["read"] == read]
        
        if type:
            filtered_notifications = [n for n in filtered_notifications if n["type"] == type]
        
        # Apply pagination
        total = len(filtered_notifications)
        paginated_notifications = filtered_notifications[skip:skip + limit]
        
        return {
            "notifications": paginated_notifications,
            "total": total,
            "unread_count": len([n for n in mock_notifications if not n["read"]])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching notifications: {str(e)}")

@router.get("/notifications/stats")
async def get_notification_stats():
    """Get notification statistics for the current user"""
    try:
        return {
            "total": 5,
            "unread": 3,
            "read": 2,
            "by_type": {
                "success": 2,
                "info": 2,
                "warning": 1,
                "error": 0
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching notification stats: {str(e)}")

@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: int):
    """Mark a notification as read"""
    return {"message": "Notification marked as read", "id": notification_id}

@router.put("/notifications/{notification_id}/unread")
async def mark_notification_unread(notification_id: int):
    """Mark a notification as unread"""
    return {"message": "Notification marked as unread", "id": notification_id}

@router.delete("/notifications/{notification_id}")
async def delete_notification(notification_id: int):
    """Delete a notification"""
    return {"message": "Notification deleted", "id": notification_id}

@router.delete("/notifications/bulk-delete")
async def bulk_delete_notifications(notification_ids: List[int]):
    """Delete multiple notifications"""
    return {
        "message": f"Deleted {len(notification_ids)} notifications",
        "deleted_count": len(notification_ids)
    }

@router.put("/notifications/mark-all-read")
async def mark_all_notifications_read():
    """Mark all notifications as read"""
    return {
        "message": "Marked all notifications as read",
        "updated_count": 3
    }

@router.put("/notifications/mark-all-unread")
async def mark_all_notifications_unread():
    """Mark all notifications as unread"""
    return {
        "message": "Marked all notifications as unread",
        "updated_count": 2
    }

@router.post("/notifications")
async def create_notification(
    title: str,
    message: str,
    type: str = "info",
    priority: str = "medium",
    metadata: Optional[dict] = None
):
    """Create a new notification"""
    return {
        "id": 999,
        "title": title,
        "message": message,
        "type": type,
        "priority": priority,
        "read": False,
        "timestamp": datetime.now().isoformat(),
        "metadata": metadata or {}
    }

@router.get("/notifications/preferences")
async def get_notification_preferences():
    """Get notification preferences for the current user"""
    return {
        "email_notifications": True,
        "push_notifications": True,
        "frequency": "immediate",
        "types": {
            "success": True,
            "info": True,
            "warning": True,
            "error": True
        }
    }

@router.put("/notifications/preferences")
async def update_notification_preferences(preferences: dict):
    """Update notification preferences for the current user"""
    return {
        "message": "Notification preferences updated",
        "preferences": preferences
    }
