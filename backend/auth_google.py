"""
Google OAuth Authentication Implementation
"""

import os
import json
import uuid
from datetime import datetime, timedelta
from typing import Optional, Dict, Any
import httpx
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from database import db

# Google OAuth Configuration
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:5173/auth/callback")
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

# Security
security = HTTPBearer()
security_optional = HTTPBearer(auto_error=False)  # For endpoints where auth is optional

class GoogleOAuth:
    def __init__(self):
        self.client_id = GOOGLE_CLIENT_ID
        self.client_secret = GOOGLE_CLIENT_SECRET
        self.redirect_uri = GOOGLE_REDIRECT_URI
        
        if not self.client_id or not self.client_secret:
            print("Warning: Google OAuth credentials not configured - OAuth features will be disabled")
            self.client_id = None
            self.client_secret = None

    def get_authorization_url(self) -> str:
        """Generate Google OAuth authorization URL"""
        if not self.client_id:
            raise ValueError("Google OAuth not configured")
        params = {
            "client_id": self.client_id,
            "redirect_uri": self.redirect_uri,
            "scope": "openid email profile",
            "response_type": "code",
            "access_type": "offline",
            "prompt": "consent"
        }
        
        query_string = "&".join([f"{k}={v}" for k, v in params.items()])
        return f"https://accounts.google.com/o/oauth2/v2/auth?{query_string}"

    async def exchange_code_for_token(self, code: str) -> Dict[str, Any]:
        """Exchange authorization code for access token"""
        if not self.client_id or not self.client_secret:
            raise ValueError("Google OAuth not configured")
        token_url = "https://oauth2.googleapis.com/token"
        
        data = {
            "client_id": self.client_id,
            "client_secret": self.client_secret,
            "code": code,
            "grant_type": "authorization_code",
            "redirect_uri": self.redirect_uri
        }
        
        async with httpx.AsyncClient() as client:
            response = await client.post(token_url, data=data)
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=400,
                    detail=f"Failed to exchange code for token: {response.text}"
                )
            
            return response.json()

    async def get_user_info(self, access_token: str) -> Dict[str, Any]:
        """Get user information from Google"""
        user_info_url = "https://www.googleapis.com/oauth2/v2/userinfo"
        headers = {"Authorization": f"Bearer {access_token}"}
        
        async with httpx.AsyncClient() as client:
            response = await client.get(user_info_url, headers=headers)
            
            if response.status_code != 200:
                raise HTTPException(
                    status_code=400,
                    detail=f"Failed to get user info: {response.text}"
                )
            
            return response.json()

    async def authenticate_user(self, code: str) -> Dict[str, Any]:
        """Complete OAuth flow and return user data"""
        try:
            # Exchange code for token
            token_data = await self.exchange_code_for_token(code)
            access_token = token_data.get("access_token")
            
            if not access_token:
                raise HTTPException(status_code=400, detail="No access token received")
            
            # Get user info from Google
            user_info = await self.get_user_info(access_token)
            
            # Check if user exists in database
            email = user_info.get("email")
            if not email:
                raise HTTPException(status_code=400, detail="No email in user info")
            
            user = db.get_user_by_email(email)
            
            if not user:
                # Create new user
                user_data = {
                    "email": email,
                    "first_name": user_info.get("given_name", ""),
                    "last_name": user_info.get("family_name", ""),
                    "display_name": user_info.get("name", ""),
                    "role": "student",  # Default role
                    "password": "",  # No password for OAuth users
                    "university": ""
                }
                
                user = db.create_user(user_data)
            
            # Generate JWT token
            jwt_token = self.create_jwt_token(user)
            
            return {
                "success": True,
                "user": {
                    "id": user['id'],
                    "email": user['email'],
                    "first_name": user['first_name'],
                    "last_name": user['last_name'],
                    "display_name": user.get('display_name'),
                    "role": user['role'],
                    "university": user.get('university')
                },
                "token": jwt_token,
                "access_token": access_token
            }
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Authentication failed: {str(e)}")

    def create_jwt_token(self, user: dict) -> str:
        """Create JWT token for user"""
        payload = {
            "user_id": user['id'],
            "email": user['email'],
            "role": user['role'],
            "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
            "iat": datetime.utcnow()
        }
        
        return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

    def verify_jwt_token(self, token: str) -> Dict[str, Any]:
        """Verify JWT token and return payload"""
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            return payload
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token has expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")

# Initialize Google OAuth
google_oauth = GoogleOAuth()

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, Any]:
    """Get current authenticated user from JWT token"""
    try:
        token = credentials.credentials
        payload = google_oauth.verify_jwt_token(token)
        
        # Get user from database
        user = db.get_user_by_id(payload.get("user_id"))
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        return {
            "id": user['id'],
            "email": user['email'],
            "role": user['role'],
            "first_name": user['first_name'],
            "last_name": user['last_name']
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")

def get_current_user_optional(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_optional)) -> Optional[Dict[str, Any]]:
    """Get current user if authenticated, otherwise return None"""
    try:
        if not credentials:
            return None
        # Try to get user from session token first, then JWT
        try:
            return get_current_user_from_session(credentials)
        except:
            # Fallback to JWT if session fails
            try:
                return get_current_user(credentials)
            except:
                return None
    except HTTPException:
        return None
    except Exception:
        return None

def get_current_user_from_session(credentials: HTTPAuthorizationCredentials = Depends(security)) -> Dict[str, Any]:
    """Get current authenticated user from session token"""
    try:
        session_token = credentials.credentials
        
        # Get session from database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT us.user_id, us.expires_at, u.email, u.role, u.first_name, u.last_name
                FROM user_sessions us
                JOIN users u ON us.user_id = u.id
                WHERE us.session_token = ? AND us.expires_at > ?
            ''', (session_token, datetime.now().timestamp()))
            
            session_data = cursor.fetchone()
            
            if not session_data:
                raise HTTPException(status_code=401, detail="Invalid or expired session")
            
            return {
                "id": session_data[0],
                "email": session_data[2],
                "role": session_data[3],
                "first_name": session_data[4],
                "last_name": session_data[5]
            }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")
