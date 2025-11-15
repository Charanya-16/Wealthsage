#!/usr/bin/env python3
"""
Script to add sample expenses for testing the expense forecasting feature
"""

from database import DatabaseManager
from datetime import datetime, timedelta
import random

# Initialize database
db = DatabaseManager()

def add_sample_expenses(user_email):
    """Add sample expenses for a specific user"""
    # Get user ID
    with db.get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM users WHERE email = ?", (user_email,))
        user = cursor.fetchone()
        
        if not user:
            print(f"User with email {user_email} not found")
            return False
            
        user_id = user['id']
        
        # Sample expense categories and their amount ranges
        expense_types = {
            'Food': (10, 100),
            'Transport': (5, 50),
            'Entertainment': (20, 200),
            'Utilities': (50, 300),
            'Shopping': (30, 250),
            'Healthcare': (20, 400),
            'Education': (100, 1000),
            'Housing': (500, 2000)
        }
        
        # Payment methods
        payment_methods = ['cash', 'card', 'online']
        
        # Generate 15 expenses over the last 30 days
        current_date = datetime.now()
        expenses = []
        
        for i in range(15):
            # Random date within last 30 days
            date = current_date - timedelta(days=random.randint(0, 30))
            
            # Random category and amount
            category = random.choice(list(expense_types.keys()))
            min_amount, max_amount = expense_types[category]
            amount = round(random.uniform(min_amount, max_amount), 2)
            
            # Random payment method
            payment_method = random.choice(payment_methods)
            
            # Description based on category
            descriptions = {
                'Food': ['Grocery shopping', 'Restaurant meal', 'Coffee and snacks'],
                'Transport': ['Bus fare', 'Fuel', 'Taxi ride'],
                'Entertainment': ['Movie tickets', 'Concert', 'Game subscription'],
                'Utilities': ['Electricity bill', 'Water bill', 'Internet bill'],
                'Shopping': ['Clothes shopping', 'Electronics', 'Home supplies'],
                'Healthcare': ['Medicine', 'Doctor visit', 'Health insurance'],
                'Education': ['Books', 'Online course', 'School supplies'],
                'Housing': ['Rent', 'Home maintenance', 'Insurance']
            }
            
            description = random.choice(descriptions[category])
            
            expenses.append({
                'user_id': user_id,
                'description': description,
                'amount': amount,
                'category': category,
                'date': date.strftime('%Y-%m-%d'),
                'payment_method': payment_method,
                'notes': f'Sample expense for {category.lower()}'
            })
        
        # Insert expenses into database
        try:
            for expense in expenses:
                cursor.execute('''
                    INSERT INTO expenses 
                    (user_id, description, amount, category, date, payment_method, notes)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                ''', (
                    expense['user_id'],
                    expense['description'],
                    expense['amount'],
                    expense['category'],
                    expense['date'],
                    expense['payment_method'],
                    expense['notes']
                ))
            
            conn.commit()
            print(f"Successfully added {len(expenses)} sample expenses for user {user_email}")
            return True
            
        except Exception as e:
            print(f"Error adding expenses: {e}")
            return False

if __name__ == "__main__":
    # Add sample expenses for demo users
    demo_users = [
        "student.demo@wealthsage.com",
        "professional.demo@wealthsage.com",
        "homemaker.demo@wealthsage.com"
    ]
    
    for email in demo_users:
        add_sample_expenses(email)