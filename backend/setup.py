#!/usr/bin/env python3
"""
WealthSage Backend Setup Script
This script helps you set up the backend environment
"""

import os
import shutil
from pathlib import Path

def create_env_file():
    """Create .env file from config.env"""
    config_file = Path("config.env")
    env_file = Path(".env")
    
    if config_file.exists() and not env_file.exists():
        shutil.copy(config_file, env_file)
        print("✅ Created .env file from config.env")
        print("📝 Please edit .env file with your actual API keys")
    elif env_file.exists():
        print("✅ .env file already exists")
    else:
        print("❌ config.env file not found")

def create_directories():
    """Create necessary directories"""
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
    """Check if requirements.txt exists"""
    if Path("requirements.txt").exists():
        print("✅ requirements.txt found")
        print("📦 Run: pip install -r requirements.txt")
    else:
        print("❌ requirements.txt not found")

def main():
    """Main setup function"""
    print("🚀 WealthSage Backend Setup")
    print("=" * 40)
    
    # Create directories
    create_directories()
    
    # Create .env file
    create_env_file()
    
    # Check dependencies
    check_dependencies()
    
    print("\n📋 Next Steps:")
    print("1. Edit .env file with your API keys")
    print("2. Install dependencies: pip install -r requirements.txt")
    print("3. Start server: python start_server.py")
    print("\n🔗 API Documentation will be available at:")
    print("   http://localhost:8000/docs")

if __name__ == "__main__":
    main()
