#!/usr/bin/env python3
"""
WealthSage Backend Server Startup Script
"""

import os
import sys
import uvicorn
from pathlib import Path
from dotenv import load_dotenv

def setup_environment():
    """Setup environment variables and directories"""
    # Load environment variables
    env_file = Path(".env")
    if env_file.exists():
        load_dotenv(env_file)
    else:
        print("⚠️  No .env file found. Using default configuration.")
        print("📝 Copy env.example to .env and configure your settings.")
    
    # Create necessary directories
    directories = [
        "data",
        "cache", 
        "uploads",
        "user_exports",
        "logs"
    ]
    
    for directory in directories:
        Path(directory).mkdir(exist_ok=True)
        print(f"📁 Created directory: {directory}")

def check_dependencies():
    """Check if all required dependencies are installed"""
    try:
        import fastapi
        import uvicorn
        import sqlite3
        import openai
        import jwt
        import requests
        import pandas
        import openpyxl
        print("All dependencies are installed")
        return True
    except ImportError as e:
        print(f"Missing dependency: {e}")
        print("Run: pip install -r requirements.txt")
        return False

def check_database():
    """Check database connection and initialize if needed"""
    try:
        from database import db
        # Test database connection
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            cursor.fetchone()
        print("Database connection successful")
        return True
    except Exception as e:
        print(f"Database connection failed: {e}")
        return False

def main():
    """Main startup function"""
    print("Starting WealthSage Backend Server...")
    print("=" * 50)
    
    # Setup environment
    setup_environment()
    
    # Check dependencies
    if not check_dependencies():
        sys.exit(1)
    
    # Check database
    if not check_database():
        print("Database initialization failed")
        sys.exit(1)
    
    # Get configuration
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    debug = os.getenv("DEBUG", "True").lower() == "true"
    reload = os.getenv("RELOAD", "True").lower() == "true"
    
    print(f"Server will start on {host}:{port}")
    print(f"Debug mode: {debug}")
    print(f"Auto-reload: {reload}")
    print("=" * 50)
    
    # Start server
    try:
        uvicorn.run(
            "app.main:app",
            host=host,
            port=port,
            reload=reload,
            log_level="info" if not debug else "debug",
            access_log=True
        )
    except KeyboardInterrupt:
        print("\nServer stopped by user")
    except Exception as e:
        print(f"Server failed to start: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
