#!/usr/bin/env python3
"""
Database seeding script for WealthSage
Creates multiple dummy users with comprehensive financial data
"""

import sys
import os
import sqlite3
import hashlib
import secrets
from datetime import datetime, timedelta
import random

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), 'backend'))

from database import DatabaseManager

# Initialize database manager
db = DatabaseManager()

# Sample data for different user types
USERS_DATA = [
    {
        "email": "student.demo@wealthsage.com",
        "password": "StudentPass123!",
        "first_name": "Sumanth",
        "last_name": "Kumar",
        "role": "Student",
        "university": "Stanford University",
        "monthly_income": 1200,
        "savings_goal": 5000,
        "current_savings": 1500
    },
    {
        "email": "professional.demo@wealthsage.com", 
        "password": "ProfessionalPass123!",
        "first_name": "Navya",
        "last_name": "Sharma",
        "role": "Professional",
        "university": "",
        "monthly_income": 8500,
        "savings_goal": 50000,
        "current_savings": 25000
    },
    {
        "email": "homemaker.demo@wealthsage.com",
        "password": "HomemakerPass123!",
        "first_name": "Lakshmi",
        "last_name": "Kumari",
        "role": "Homemaker",
        "university": "",
        "monthly_income": 0,
        "savings_goal": 10000,
        "current_savings": 5000
    },
    {
        "email": "elderly.demo@wealthsage.com",
        "password": "ElderlyPass123!",
        "first_name": "Ramesh",
        "last_name": "Patel",
        "role": "Elderly",
        "university": "",
        "monthly_income": 3000,
        "savings_goal": 20000,
        "current_savings": 15000
    }
]

# Income sources by user type
INCOME_SOURCES_DATA = {
    "Student": [
        {"source_name": "Part-time Job", "source_type": "job", "amount": 800, "frequency": "monthly"},
        {"source_name": "Scholarship", "source_type": "scholarship", "amount": 2000, "frequency": "semester"},
        {"source_name": "Freelance Tutoring", "source_type": "freelance", "amount": 400, "frequency": "monthly"}
    ],
    "Professional": [
        {"source_name": "Software Engineer Salary", "source_type": "job", "amount": 8500, "frequency": "monthly"},
        {"source_name": "Freelance Consulting", "source_type": "freelance", "amount": 1500, "frequency": "monthly"},
        {"source_name": "Stock Dividends", "source_type": "investment", "amount": 500, "frequency": "monthly"},
        {"source_name": "Annual Bonus", "source_type": "bonus", "amount": 20000, "frequency": "yearly"}
    ],
    "Homemaker": [
        {"source_name": "Family Allowance", "source_type": "other", "amount": 2000, "frequency": "monthly"},
        {"source_name": "Online Selling", "source_type": "freelance", "amount": 300, "frequency": "monthly"}
    ],
    "Elderly": [
        {"source_name": "Pension", "source_type": "pension", "amount": 2500, "frequency": "monthly"},
        {"source_name": "Social Security", "source_type": "pension", "amount": 1500, "frequency": "monthly"},
        {"source_name": "Investment Dividends", "source_type": "investment", "amount": 800, "frequency": "monthly"}
    ]
}

# Expense categories and sample expenses
EXPENSE_CATEGORIES = {
    "food": ["Groceries", "Restaurant", "Coffee", "Lunch", "Dinner"],
    "transportation": ["Gas", "Uber", "Public Transport", "Car Maintenance", "Parking"],
    "entertainment": ["Netflix", "Movies", "Games", "Books", "Concerts"],
    "utilities": ["Electricity", "Water", "Internet", "Phone", "Cable"],
    "healthcare": ["Doctor Visit", "Medicine", "Gym", "Dental", "Vision"],
    "housing": ["Rent", "Mortgage", "Insurance", "Repairs", "Furniture"],
    "education": ["Books", "Tuition", "Supplies", "Courses", "Software"],
    "shopping": ["Clothes", "Electronics", "Gifts", "Personal Care", "Home Goods"]
}

# Financial goals by user type
GOALS_DATA = {
    "Student": [
        {"goal_name": "Emergency Fund", "target_amount": 2000, "current_amount": 500, "target_date": "2024-12-31", "category": "emergency"},
        {"goal_name": "Study Abroad", "target_amount": 8000, "current_amount": 2000, "target_date": "2025-06-01", "category": "education"},
        {"goal_name": "New Laptop", "target_amount": 1500, "current_amount": 300, "target_date": "2024-08-15", "category": "education"}
    ],
    "Professional": [
        {"goal_name": "Emergency Fund", "target_amount": 15000, "current_amount": 8000, "target_date": "2024-12-31", "category": "emergency"},
        {"goal_name": "Home Down Payment", "target_amount": 100000, "current_amount": 40000, "target_date": "2025-12-31", "category": "housing"},
        {"goal_name": "Vacation to Japan", "target_amount": 5000, "current_amount": 2000, "target_date": "2024-10-01", "category": "travel"},
        {"goal_name": "New Car", "target_amount": 35000, "current_amount": 15000, "target_date": "2025-06-01", "category": "major_purchase"}
    ],
    "Homemaker": [
        {"goal_name": "Family Emergency Fund", "target_amount": 10000, "current_amount": 3000, "target_date": "2024-12-31", "category": "emergency"},
        {"goal_name": "Home Renovation", "target_amount": 25000, "current_amount": 8000, "target_date": "2025-08-01", "category": "housing"},
        {"goal_name": "Family Vacation", "target_amount": 4000, "current_amount": 1500, "target_date": "2024-07-15", "category": "travel"}
    ],
    "Elderly": [
        {"goal_name": "Healthcare Fund", "target_amount": 20000, "current_amount": 12000, "target_date": "2024-12-31", "category": "healthcare"},
        {"goal_name": "Grandchildren Education", "target_amount": 15000, "current_amount": 5000, "target_date": "2025-12-31", "category": "education"},
        {"goal_name": "Travel Fund", "target_amount": 8000, "current_amount": 3000, "target_date": "2024-09-01", "category": "travel"}
    ]
}

# Stock holdings data
STOCK_HOLDINGS_DATA = [
    {"symbol": "AAPL", "company_name": "Apple Inc.", "shares": 10, "purchase_price": 150.00, "purchase_date": "2024-01-15"},
    {"symbol": "GOOGL", "company_name": "Alphabet Inc.", "shares": 5, "purchase_price": 2800.00, "purchase_date": "2024-02-01"},
    {"symbol": "MSFT", "company_name": "Microsoft Corporation", "shares": 8, "purchase_price": 350.00, "purchase_date": "2024-01-20"},
    {"symbol": "TSLA", "company_name": "Tesla Inc.", "shares": 3, "purchase_price": 200.00, "purchase_date": "2024-02-10"},
    {"symbol": "AMZN", "company_name": "Amazon.com Inc.", "shares": 6, "purchase_price": 150.00, "purchase_date": "2024-01-25"}
]

# Stock watchlist data
WATCHLIST_DATA = [
    {"symbol": "NVDA", "company_name": "NVIDIA Corporation", "target_price": 800.00, "notes": "AI chip leader"},
    {"symbol": "META", "company_name": "Meta Platforms Inc.", "target_price": 300.00, "notes": "Social media and VR"},
    {"symbol": "NFLX", "company_name": "Netflix Inc.", "target_price": 500.00, "notes": "Streaming leader"},
    {"symbol": "AMD", "company_name": "Advanced Micro Devices", "target_price": 120.00, "notes": "CPU and GPU manufacturer"}
]

def generate_expenses(user_id, user_role, num_expenses=20):
    """Generate random expenses for a user"""
    expenses = []
    base_date = datetime.now() - timedelta(days=30)
    
    for i in range(num_expenses):
        category = random.choice(list(EXPENSE_CATEGORIES.keys()))
        description = random.choice(EXPENSE_CATEGORIES[category])
        
        # Adjust amounts based on user role
        if user_role == "Student":
            amount = round(random.uniform(5, 100), 2)
        elif user_role == "Professional":
            amount = round(random.uniform(10, 500), 2)
        elif user_role == "Homemaker":
            amount = round(random.uniform(5, 200), 2)
        else:  # Elderly
            amount = round(random.uniform(5, 150), 2)
        
        expense_date = base_date + timedelta(days=random.randint(0, 30))
        
        expenses.append({
            "user_id": user_id,
            "description": description,
            "amount": amount,
            "category": category,
            "date": expense_date.strftime("%Y-%m-%d"),
            "payment_method": random.choice(["card", "cash", "digital"]),
            "notes": f"Auto-generated expense #{i+1}"
        })
    
    return expenses

def seed_database():
    """Seed the database with comprehensive dummy data"""
    print("🌱 Starting database seeding for WealthSage...")
    print("=" * 60)
    
    try:
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            # Clear existing data (optional - comment out to keep existing data)
            print("🧹 Clearing existing data...")
            cursor.execute("DELETE FROM stock_watchlist")
            cursor.execute("DELETE FROM stock_holdings") 
            cursor.execute("DELETE FROM financial_goals")
            cursor.execute("DELETE FROM expenses")
            cursor.execute("DELETE FROM income_sources")
            cursor.execute("DELETE FROM user_sessions")
            cursor.execute("DELETE FROM user_profiles")
            cursor.execute("DELETE FROM users")
            conn.commit()
            print("✅ Existing data cleared")
            
            created_users = []
            
            # Create users
            print("\n👥 Creating users...")
            for user_data in USERS_DATA:
                # Hash password
                password_hash = db.hash_password(user_data["password"])
                
                # Insert user
                cursor.execute('''
                    INSERT INTO users (
                        uid, email, password_hash, first_name, last_name, 
                        display_name, role, is_active, is_verified, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    secrets.token_urlsafe(16),
                    user_data["email"],
                    password_hash,
                    user_data["first_name"],
                    user_data["last_name"],
                    f"{user_data['first_name']} {user_data['last_name']}",
                    user_data["role"],
                    1,  # is_active
                    1,  # is_verified
                    datetime.now().isoformat()
                ))
                
                user_id = cursor.lastrowid
                
                # Create user profile
                cursor.execute('''
                    INSERT INTO user_profiles (
                        user_id, university, monthly_income, savings_goal, 
                        current_savings, budget_limit, preferences
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (
                    user_id,
                    user_data["university"],
                    user_data["monthly_income"],
                    user_data["savings_goal"],
                    user_data["current_savings"],
                    user_data["monthly_income"] * 0.8,  # 80% of income as budget
                    '{"theme": "light", "notifications": true}'
                ))
                
                created_users.append({
                    "id": user_id,
                    "email": user_data["email"],
                    "password": user_data["password"],
                    "role": user_data["role"],
                    "name": f"{user_data['first_name']} {user_data['last_name']}"
                })
                
                print(f"  ✅ Created: {user_data['first_name']} {user_data['last_name']} ({user_data['role']})")
            
            # Add income sources for each user
            print("\n💰 Adding income sources...")
            for user in created_users:
                user_role = user["role"]
                if user_role in INCOME_SOURCES_DATA:
                    for income in INCOME_SOURCES_DATA[user_role]:
                        cursor.execute('''
                            INSERT INTO income_sources (
                                user_id, source_name, source_type, amount, frequency,
                                description, status, created_at, updated_at
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ''', (
                            user["id"],
                            income["source_name"],
                            income["source_type"],
                            income["amount"],
                            income["frequency"],
                            f"Auto-generated income: {income['source_name']}",
                            "active",
                            datetime.now().isoformat(),
                            datetime.now().isoformat()
                        ))
                        print(f"  ✅ Added income for {user['name']}: {income['source_name']}")
            
            # Add expenses for each user
            print("\n💸 Adding expenses...")
            for user in created_users:
                expenses = generate_expenses(user["id"], user["role"])
                for expense in expenses:
                    cursor.execute('''
                        INSERT INTO expenses (
                            user_id, description, amount, category, date,
                            payment_method, notes, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        expense["user_id"],
                        expense["description"],
                        expense["amount"],
                        expense["category"],
                        expense["date"],
                        expense["payment_method"],
                        expense["notes"],
                        datetime.now().isoformat(),
                        datetime.now().isoformat()
                    ))
                print(f"  ✅ Added {len(expenses)} expenses for {user['name']}")
            
            # Add financial goals for each user
            print("\n🎯 Adding financial goals...")
            for user in created_users:
                user_role = user["role"]
                if user_role in GOALS_DATA:
                    for goal in GOALS_DATA[user_role]:
                        cursor.execute('''
                            INSERT INTO financial_goals (
                                user_id, goal_name, target_amount, current_amount,
                                target_date, category, description, is_completed,
                                created_at, updated_at
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        ''', (
                            user["id"],
                            goal["goal_name"],
                            goal["target_amount"],
                            goal["current_amount"],
                            goal["target_date"],
                            goal["category"],
                            f"Auto-generated goal: {goal['goal_name']}",
                            0,  # not completed
                            datetime.now().isoformat(),
                            datetime.now().isoformat()
                        ))
                        print(f"  ✅ Added goal for {user['name']}: {goal['goal_name']}")
            
            # Add stock holdings for professional users
            print("\n📈 Adding stock holdings...")
            professional_users = [u for u in created_users if u["role"] == "Professional"]
            for user in professional_users:
                for stock in STOCK_HOLDINGS_DATA:
                    cursor.execute('''
                        INSERT INTO stock_holdings (
                            user_id, symbol, company_name, shares, purchase_price,
                            current_price, purchase_date, total_investment,
                            current_value, profit_loss, created_at, updated_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (
                        user["id"],
                        stock["symbol"],
                        stock["company_name"],
                        stock["shares"],
                        stock["purchase_price"],
                        stock["purchase_price"] * 1.1,  # Assume 10% gain
                        stock["purchase_date"],
                        stock["shares"] * stock["purchase_price"],
                        stock["shares"] * stock["purchase_price"] * 1.1,
                        stock["shares"] * stock["purchase_price"] * 0.1,
                        datetime.now().isoformat(),
                        datetime.now().isoformat()
                    ))
                    print(f"  ✅ Added stock holding for {user['name']}: {stock['symbol']}")
            
            # Add stock watchlist for professional users
            print("\n👀 Adding stock watchlist...")
            for user in professional_users:
                for stock in WATCHLIST_DATA:
                    cursor.execute('''
                        INSERT INTO stock_watchlist (
                            user_id, symbol, company_name, target_price, notes, created_at
                        ) VALUES (?, ?, ?, ?, ?, ?)
                    ''', (
                        user["id"],
                        stock["symbol"],
                        stock["company_name"],
                        stock["target_price"],
                        stock["notes"],
                        datetime.now().isoformat()
                    ))
                    print(f"  ✅ Added to watchlist for {user['name']}: {stock['symbol']}")
            
            conn.commit()
            
            # Generate summary
            print("\n📊 Database Summary:")
            print("=" * 40)
            
            # Count records
            cursor.execute("SELECT COUNT(*) FROM users")
            user_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM income_sources")
            income_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM expenses")
            expense_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM financial_goals")
            goals_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM stock_holdings")
            stocks_count = cursor.fetchone()[0]
            
            cursor.execute("SELECT COUNT(*) FROM stock_watchlist")
            watchlist_count = cursor.fetchone()[0]
            
            print(f"👥 Users: {user_count}")
            print(f"💰 Income Sources: {income_count}")
            print(f"💸 Expenses: {expense_count}")
            print(f"🎯 Financial Goals: {goals_count}")
            print(f"📈 Stock Holdings: {stocks_count}")
            print(f"👀 Watchlist Items: {watchlist_count}")
            
            # Save account details to file
            account_details = {
                "created_at": datetime.now().isoformat(),
                "users": created_users,
                "summary": {
                    "users": user_count,
                    "income_sources": income_count,
                    "expenses": expense_count,
                    "goals": goals_count,
                    "stock_holdings": stocks_count,
                    "watchlist_items": watchlist_count
                }
            }
            
            filename = f"database_seed_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
            import json
            with open(filename, 'w') as f:
                json.dump(account_details, f, indent=2)
            
            print(f"\n💾 Seed data saved to: {filename}")
            print("\n🎉 Database seeding completed successfully!")
            print("=" * 60)
            print("You can now login to the frontend with any of these accounts:")
            for user in created_users:
                print(f"📧 {user['email']} | 🔑 {user['password']} | 👤 {user['name']} ({user['role']})")
            
    except Exception as e:
        print(f"❌ Error seeding database: {e}")
        raise

if __name__ == "__main__":
    seed_database()
