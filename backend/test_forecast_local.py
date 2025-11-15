from database import db
from ml_models import expense_forecaster

user = db.get_user_by_email('student.demo@wealthsage.com')
if not user:
    print('User not found')
    exit(1)

user_id = user['id']
expenses = db.get_user_expenses(user_id)
print(f'Found {len(expenses)} expenses for user {user["email"]}')

# Convert rows to dicts (db.get_user_expenses already returns list of dicts)
if len(expenses) == 0:
    print('No expenses to test')
    exit(0)

# Train model
res = expense_forecaster.train(expenses)
print('Train result:', res)

# Predict
preds = expense_forecaster.predict(expenses, days_ahead=14)
print('Number of predictions:', len(preds))
if len(preds) > 0:
    print('First prediction example:', preds[0])
    total = sum(p.get('predicted_amount', 0) for p in preds)
    print('Total predicted amount (14 days):', total)
else:
    print('No predictions returned')
