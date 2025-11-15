import time
import requests
from database import db

# Wait briefly for server to be ready (if starting server just now)
print('Preparing to create session and call forecast API...')

user = db.get_user_by_email('student.demo@wealthsage.com')
if not user:
    print('Demo user not found')
    exit(1)

# Create session token
try:
    token = db.create_session(user['id'])
    print('Created session token:', token)
except Exception as e:
    print('Error creating session:', e)
    exit(1)

# Call forecast endpoint
url = 'http://localhost:8000/api/ml/expenses/forecast'
headers = {
    'Authorization': f'Bearer {token}',
    'Content-Type': 'application/json'
}

payload = {'days_ahead': 14}

try:
    resp = requests.post(url, json=payload, headers=headers, timeout=10)
    print('Status code:', resp.status_code)
    try:
        print('Response JSON:', resp.json())
    except Exception:
        print('Response text:', resp.text)
except Exception as e:
    print('Error calling forecast API:', e)
