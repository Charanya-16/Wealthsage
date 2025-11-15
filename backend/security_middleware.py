"""
Security middleware for WealthSage API
Handles rate limiting, CORS, and security headers
"""

import time
import hashlib
from typing import Dict, Optional
from fastapi import Request, HTTPException, status
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
import redis
import os
from dotenv import load_dotenv

load_dotenv()

# Redis configuration for rate limiting
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

try:
    redis_client = redis.from_url(REDIS_URL, decode_responses=True)
    redis_client.ping()  # Test connection
except Exception:
    # Fallback to in-memory storage if Redis is not available
    redis_client = None

# Rate limiter configuration
limiter = Limiter(
    key_func=get_remote_address,
    storage_uri=REDIS_URL if redis_client else "memory://",
    enabled=True
)

# Rate limit configurations - Very high limits to avoid 429 errors
RATE_LIMITS = {
    "auth": "10000000/minute",  # Authentication endpoints
    "api": "10000000/hour",    # General API endpoints
    "chatbot": "1000000/hour", # Chatbot endpoints
    "stocks": "10000000/hour",  # Stock data endpoints
    "admin": "100000000/minute",   # Admin endpoints
    "ml": "1000/hour"  # ML endpoints (more restrictive due to computational cost)
}

class SecurityMiddleware:
    """Enhanced security middleware for WealthSage API"""
    
    def __init__(self):
        self.rate_limiter = limiter
        self.blocked_ips = set()
        self.suspicious_ips = {}  # IP -> {count, last_seen}
        
    def get_rate_limit_key(self, request: Request, endpoint: str) -> str:
        """Generate rate limit key based on IP and endpoint"""
        client_ip = get_remote_address(request)
        return f"rate_limit:{endpoint}:{client_ip}"
    
    def check_suspicious_activity(self, request: Request) -> bool:
        """Check for suspicious activity patterns"""
        client_ip = get_remote_address(request)
        current_time = time.time()
        
        # Clean old entries (older than 1 hour)
        self.suspicious_ips = {
            ip: data for ip, data in self.suspicious_ips.items()
            if current_time - data["last_seen"] < 3600
        }
        
        # Check if IP is blocked
        if client_ip in self.blocked_ips:
            return True
            
        # Check for suspicious patterns
        if client_ip in self.suspicious_ips:
            data = self.suspicious_ips[client_ip]
            if data["count"] > 10 and current_time - data["last_seen"] < 300:  # 10 requests in 5 minutes
                self.blocked_ips.add(client_ip)
                return True
            elif current_time - data["last_seen"] > 300:  # Reset after 5 minutes
                del self.suspicious_ips[client_ip]
        
        return False
    
    def record_request(self, request: Request):
        """Record request for suspicious activity detection"""
        client_ip = get_remote_address(request)
        current_time = time.time()
        
        if client_ip not in self.suspicious_ips:
            self.suspicious_ips[client_ip] = {"count": 0, "last_seen": current_time}
        
        self.suspicious_ips[client_ip]["count"] += 1
        self.suspicious_ips[client_ip]["last_seen"] = current_time
    
    def add_security_headers(self, response: JSONResponse) -> JSONResponse:
        """Add security headers to response"""
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
        return response
    
    async def __call__(self, request: Request, call_next):
        """Main middleware function"""
        # Skip security checks for health endpoints
        if request.url.path in ["/", "/api/health", "/docs", "/openapi.json"]:
            response = await call_next(request)
            return self.add_security_headers(response)
        
        # Check for suspicious activity - DISABLED to avoid 429 errors
        # if self.check_suspicious_activity(request):
        #     return JSONResponse(
        #         status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        #         content={"detail": "Too many requests from this IP. Please try again later."}
        #     )
        
        # Record request - DISABLED to avoid 429 errors
        # self.record_request(request)
        
        # Add request ID for tracking
        request_id = hashlib.md5(f"{request.client.host}{time.time()}".encode()).hexdigest()[:8]
        request.state.request_id = request_id
        
        # Process request
        response = await call_next(request)
        
        # Add security headers
        response = self.add_security_headers(response)
        response.headers["X-Request-ID"] = request_id
        
        return response

# Rate limit decorators
def rate_limit_auth():
    """Rate limit for authentication endpoints"""
    return limiter.limit(RATE_LIMITS["auth"])

def rate_limit_api():
    """Rate limit for general API endpoints"""
    return limiter.limit(RATE_LIMITS["api"])

def rate_limit_chatbot():
    """Rate limit for chatbot endpoints"""
    return limiter.limit(RATE_LIMITS["chatbot"])

def rate_limit_stocks():
    """Rate limit for stock data endpoints"""
    return limiter.limit(RATE_LIMITS["stocks"])

def rate_limit_admin():
    """Rate limit for admin endpoints"""
    return limiter.limit(RATE_LIMITS["admin"])

def rate_limit_ml():
    """Rate limit for ML endpoints"""
    return limiter.limit(RATE_LIMITS["ml"])

# Custom rate limit exceeded handler
def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    """Custom handler for rate limit exceeded"""
    return JSONResponse(
        status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        content={
            "detail": f"Rate limit exceeded: {exc.detail}",
            "retry_after": exc.retry_after
        }
    )

# Initialize security middleware
security_middleware = SecurityMiddleware()

