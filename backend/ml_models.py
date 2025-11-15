"""
ML Models for WealthSage
Provides machine learning capabilities for financial predictions and insights
"""

import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional, Tuple
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.cluster import KMeans
import joblib
import os
import logging

logger = logging.getLogger(__name__)

def safe_float(value, default=0.0):
    """Convert value to float, replacing inf/nan with default value"""
    try:
        val = float(value)
        # Check for NaN
        if not (val == val):
            return default
        # Check for infinity
        if abs(val) == float('inf'):
            return 999999999.0 if val > 0 else -999999999.0
        return val
    except (ValueError, TypeError):
        return default

class ExpenseForecaster:
    """Predict future expenses based on historical patterns"""
    
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42, n_jobs=-1)
        self.scaler = StandardScaler()
        self.is_trained = False
        self.model_path = "cache/expense_forecaster.pkl"
        # Keep this aligned with the API check; lowered to 10 so forecasts can be generated
        # with smaller demo datasets and to match existing API messages.
        self.min_training_samples = 10
        
    def prepare_features(self, expenses: List[Dict]) -> pd.DataFrame:
        """Prepare features from expense data"""
        if not expenses:
            return pd.DataFrame()
        
        try:
            df = pd.DataFrame(expenses)
            df['date'] = pd.to_datetime(df['date'], errors='coerce')
            df = df.dropna(subset=['date'])
            df = df.sort_values('date')
            
            if len(df) == 0:
                return pd.DataFrame()
            
            # Feature engineering
            df['day_of_week'] = df['date'].dt.dayofweek
            df['day_of_month'] = df['date'].dt.day
            df['month'] = df['date'].dt.month
            df['year'] = df['date'].dt.year
            df['is_weekend'] = (df['day_of_week'] >= 5).astype(int)
            
            # Category encoding
            le_category = LabelEncoder()
            if 'category' in df.columns:
                df['category_encoded'] = le_category.fit_transform(df['category'].astype(str))
            else:
                df['category_encoded'] = 0
            
            # Ensure amount is numeric
            df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)
            
            # Rolling statistics
            df['amount_rolling_mean_7'] = df['amount'].rolling(window=7, min_periods=1).mean()
            df['amount_rolling_mean_30'] = df['amount'].rolling(window=30, min_periods=1).mean()
            df['amount_rolling_std_7'] = df['amount'].rolling(window=7, min_periods=1).std().fillna(0)
            
            # Lag features
            df['amount_lag_1'] = df['amount'].shift(1).fillna(df['amount'].mean() if len(df) > 0 else 0)
            df['amount_lag_7'] = df['amount'].shift(7).fillna(df['amount'].mean() if len(df) > 0 else 0)
            
            return df
        except Exception as e:
            logger.error(f"Error preparing features: {e}")
            return pd.DataFrame()
    
    def train(self, expenses: List[Dict]) -> Dict[str, float]:
        """Train the expense forecasting model"""
        try:
            df = self.prepare_features(expenses)
            
            if len(df) < self.min_training_samples:
                logger.warning(f"Insufficient data for training (need at least {self.min_training_samples} records, got {len(df)})")
                return {"error": f"Insufficient data. Need at least {self.min_training_samples} expense records."}
            
            # Prepare features and target
            feature_cols = [
                'day_of_week', 'day_of_month', 'month', 'year',
                'is_weekend', 'category_encoded',
                'amount_rolling_mean_7', 'amount_rolling_mean_30',
                'amount_rolling_std_7', 'amount_lag_1', 'amount_lag_7'
            ]
            
            # Ensure all feature columns exist
            for col in feature_cols:
                if col not in df.columns:
                    df[col] = 0
            
            X = df[feature_cols].fillna(0)
            y = df['amount']
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Scale features
            X_train_scaled = self.scaler.fit_transform(X_train)
            X_test_scaled = self.scaler.transform(X_test)
            
            # Train model
            self.model.fit(X_train_scaled, y_train)
            
            # Evaluate
            y_pred = self.model.predict(X_test_scaled)
            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            
            self.is_trained = True
            
            # Save model
            os.makedirs("cache", exist_ok=True)
            joblib.dump({
                'model': self.model,
                'scaler': self.scaler,
                'feature_cols': feature_cols
            }, self.model_path)
            
            return {
                "mae": float(mae),
                "rmse": float(rmse),
                "training_samples": len(X_train),
                "test_samples": len(X_test),
                "success": True
            }
            
        except Exception as e:
            logger.error(f"Error training expense forecaster: {e}", exc_info=True)
            return {"error": str(e)}
    
    def predict(self, expenses: List[Dict], days_ahead: int = 30) -> List[Dict]:
        """Predict expenses for next N days"""
        try:
            if not self.is_trained:
                # Try to load saved model
                if os.path.exists(self.model_path):
                    try:
                        saved = joblib.load(self.model_path)
                        self.model = saved['model']
                        self.scaler = saved['scaler']
                        self.is_trained = True
                    except Exception as e:
                        logger.error(f"Error loading saved model: {e}")
                        # Train on available data
                        result = self.train(expenses)
                        if "error" in result:
                            return []
                else:
                    # Train on available data
                    result = self.train(expenses)
                    if "error" in result:
                        return []
            
            df = self.prepare_features(expenses)
            if df.empty:
                return []
            
            # Get last known values
            last_row = df.iloc[-1]
            
            # Get most common category
            if 'category' in df.columns:
                most_common_category = df['category'].mode()[0] if len(df['category'].mode()) > 0 else 'other'
                le_category = LabelEncoder()
                le_category.fit(df['category'].astype(str))
                category_encoded = le_category.transform([most_common_category])[0]
            else:
                category_encoded = 0
            
            # Calculate average daily expense as fallback
            avg_daily_expense = safe_float(df['amount'].mean() if len(df) > 0 else 0)
            
            # Safely get values from last_row (pandas Series)
            def get_row_value(key, default=0):
                try:
                    val = last_row[key] if key in last_row.index else default
                    return safe_float(val, default)
                except (KeyError, IndexError, TypeError):
                    return safe_float(default)
            
            predictions = []
            for day in range(1, days_ahead + 1):
                future_date = datetime.now() + timedelta(days=day)
                
                # Prepare features for future date
                features = pd.DataFrame([{
                    'day_of_week': future_date.weekday(),
                    'day_of_month': future_date.day,
                    'month': future_date.month,
                    'year': future_date.year,
                    'is_weekend': 1 if future_date.weekday() >= 5 else 0,
                    'category_encoded': category_encoded,
                    'amount_rolling_mean_7': get_row_value('amount_rolling_mean_7', avg_daily_expense),
                    'amount_rolling_mean_30': get_row_value('amount_rolling_mean_30', avg_daily_expense),
                    'amount_rolling_std_7': get_row_value('amount_rolling_std_7', 0),
                    'amount_lag_1': get_row_value('amount', avg_daily_expense),
                    'amount_lag_7': get_row_value('amount', avg_daily_expense)
                }])
                
                features = features.fillna(0)
                
                try:
                    features_scaled = self.scaler.transform(features)
                    predicted_amount = max(0, self.model.predict(features_scaled)[0])  # Ensure non-negative
                    
                    # If prediction is 0 or NaN, use fallback
                    if predicted_amount <= 0 or not (predicted_amount == predicted_amount):
                        predicted_amount = avg_daily_expense
                except Exception as e:
                    logger.warning(f"Error in model prediction, using fallback: {e}")
                    predicted_amount = avg_daily_expense
                
                predictions.append({
                    "date": future_date.strftime("%Y-%m-%d"),
                    "predicted_amount": safe_float(predicted_amount),
                    "confidence": 0.7  # Can be improved with prediction intervals
                })
            
            return predictions
            
        except Exception as e:
            logger.error(f"Error predicting expenses: {e}", exc_info=True)
            return []


class AnomalyDetector:
    """Detect unusual spending patterns"""
    
    def __init__(self, contamination=0.1):
        self.model = IsolationForest(contamination=contamination, random_state=42, n_jobs=-1)
        self.scaler = StandardScaler()
        self.is_trained = False
        self.min_samples = 10
    
    def detect_anomalies(self, expenses: List[Dict]) -> List[Dict]:
        """Detect anomalous expenses"""
        try:
            if len(expenses) < self.min_samples:
                return []
            
            df = pd.DataFrame(expenses)
            df['date'] = pd.to_datetime(df['date'], errors='coerce')
            df = df.dropna(subset=['date'])
            df = df.sort_values('date')
            
            if len(df) < self.min_samples:
                return []
            
            # Feature engineering
            df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)
            amount_mean = df['amount'].mean()
            amount_std = df['amount'].std()
            
            if amount_std == 0:
                return []  # No variation in amounts
            
            df['amount_zscore'] = (df['amount'] - amount_mean) / amount_std
            df['day_of_week'] = df['date'].dt.dayofweek
            df['day_of_month'] = df['date'].dt.day
            
            # Category frequency
            if 'category' in df.columns:
                category_counts = df['category'].value_counts()
                df['category_frequency'] = df['category'].map(category_counts).fillna(0)
            else:
                df['category_frequency'] = 0
            
            # Prepare features
            features = df[['amount', 'amount_zscore', 'day_of_week', 'day_of_month', 'category_frequency']].fillna(0)
            features_scaled = self.scaler.fit_transform(features)
            
            # Train and predict
            self.model.fit(features_scaled)
            predictions = self.model.predict(features_scaled)
            anomaly_scores = self.model.score_samples(features_scaled)
            
            # Mark anomalies
            df['is_anomaly'] = (predictions == -1)
            df['anomaly_score'] = anomaly_scores
            
            anomalies = df[df['is_anomaly']].to_dict('records')
            
            result = []
            for exp in anomalies:
                result.append({
                    "id": str(exp.get('id', '')),
                    "date": exp['date'].strftime("%Y-%m-%d") if isinstance(exp['date'], pd.Timestamp) else str(exp['date']),
                    "amount": safe_float(exp.get('amount', 0)),
                    "category": exp.get('category', 'unknown'),
                    "description": exp.get('description', ''),
                    "anomaly_score": safe_float(exp.get('anomaly_score', 0)),
                    "reason": self._get_anomaly_reason(exp)
                })
            
            return result
            
        except Exception as e:
            logger.error(f"Error detecting anomalies: {e}", exc_info=True)
            return []
    
    def _get_anomaly_reason(self, expense: Dict) -> str:
        """Generate reason for anomaly"""
        amount = expense.get('amount', 0)
        category = expense.get('category', 'unknown')
        zscore = expense.get('amount_zscore', 0)
        
        if zscore > 2:
            return f"Unusually high amount (₹{amount:.2f}) for {category} category"
        elif zscore < -2:
            return f"Unusually low amount (₹{amount:.2f}) for {category} category"
        else:
            return f"Unusual pattern in {category} category"


class ExpenseClassifier:
    """Auto-categorize expenses from descriptions using NLP"""
    
    def __init__(self):
        self.vectorizer = TfidfVectorizer(max_features=100, stop_words='english', min_df=2)
        self.model = MultinomialNB()
        self.label_encoder = LabelEncoder()
        self.is_trained = False
        self.model_path = "cache/expense_classifier.pkl"
        self.min_training_samples = 20
    
    def train(self, expenses: List[Dict]) -> Dict[str, Any]:
        """Train the expense classifier"""
        try:
            if len(expenses) < self.min_training_samples:
                return {"error": f"Insufficient data for training. Need at least {self.min_training_samples} expense records."}
            
            df = pd.DataFrame(expenses)
            
            # Filter out rows with missing descriptions or categories
            df = df.dropna(subset=['description', 'category'])
            
            if len(df) < self.min_training_samples:
                return {"error": f"Insufficient valid data for training. Need at least {self.min_training_samples} records with descriptions and categories."}
            
            # Prepare data
            descriptions = df['description'].fillna('').astype(str)
            categories = df['category'].astype(str)
            
            # Encode categories
            categories_encoded = self.label_encoder.fit_transform(categories)
            
            # Vectorize descriptions
            X = self.vectorizer.fit_transform(descriptions)
            y = categories_encoded
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Train model
            self.model.fit(X_train, y_train)
            
            # Evaluate
            accuracy = self.model.score(X_test, y_test)
            self.is_trained = True
            
            # Save model
            os.makedirs("cache", exist_ok=True)
            joblib.dump({
                'model': self.model,
                'vectorizer': self.vectorizer,
                'label_encoder': self.label_encoder
            }, self.model_path)
            
            return {
                "accuracy": safe_float(accuracy),
                "training_samples": len(X_train),
                "test_samples": len(X_test),
                "categories": list(self.label_encoder.classes_),
                "success": True
            }
            
        except Exception as e:
            logger.error(f"Error training expense classifier: {e}", exc_info=True)
            return {"error": str(e)}
    
    def predict_category(self, description: str) -> Dict[str, Any]:
        """Predict expense category from description"""
        try:
            if not self.is_trained:
                # Try to load saved model
                if os.path.exists(self.model_path):
                    try:
                        saved = joblib.load(self.model_path)
                        self.model = saved['model']
                        self.vectorizer = saved['vectorizer']
                        self.label_encoder = saved['label_encoder']
                        self.is_trained = True
                    except Exception as e:
                        logger.error(f"Error loading saved classifier: {e}")
                        return {"error": "Model not trained and cannot be loaded"}
                else:
                    return {"error": "Model not trained"}
            
            if not description or len(description.strip()) == 0:
                return {"error": "Description cannot be empty"}
            
            # Vectorize description
            X = self.vectorizer.transform([description])
            
            # Predict
            category_encoded = self.model.predict(X)[0]
            category = self.label_encoder.inverse_transform([category_encoded])[0]
            
            # Get probabilities
            probabilities = self.model.predict_proba(X)[0]
            confidence = safe_float(max(probabilities))
            
            # Get top 3 categories
            top_indices = probabilities.argsort()[-3:][::-1]
            all_probabilities = {
                self.label_encoder.classes_[idx]: safe_float(probabilities[idx])
                for idx in top_indices
            }
            
            return {
                "category": category,
                "confidence": confidence,
                "all_probabilities": all_probabilities
            }
            
        except Exception as e:
            logger.error(f"Error predicting category: {e}", exc_info=True)
            return {"error": str(e)}


class BudgetRecommender:
    """ML-based budget recommendations"""
    
    def recommend_budget(self, income: float, expenses: List[Dict], goals: List[Dict]) -> Dict[str, Any]:
        """Recommend optimal budget allocation"""
        try:
            if income <= 0:
                return self._default_budget(income)
            
            if not expenses:
                return self._default_budget(income)
            
            df = pd.DataFrame(expenses)
            df['date'] = pd.to_datetime(df['date'], errors='coerce')
            df = df.dropna(subset=['date'])
            df['amount'] = pd.to_numeric(df['amount'], errors='coerce').fillna(0)
            
            if len(df) == 0:
                return self._default_budget(income)
            
            # Calculate historical spending by category
            if 'category' in df.columns:
                category_spending = df.groupby('category')['amount'].agg(['mean', 'std', 'count']).to_dict('index')
            else:
                category_spending = {}
            
            # Calculate average monthly spending
            monthly_spending = df.groupby(df['date'].dt.to_period('M'))['amount'].sum()
            avg_monthly_spending = float(monthly_spending.mean()) if len(monthly_spending) > 0 else 0
            
            # Calculate savings rate
            savings_rate = (income - avg_monthly_spending) / income if income > 0 else 0
            
            # Recommend budget allocation
            recommended_budgets = {}
            total_recommended = 0
            
            for category, stats in category_spending.items():
                mean_spend = stats['mean']
                std_spend = stats.get('std', 0)
                
                # Recommend budget as mean + 0.5*std (allows some flexibility)
                recommended = mean_spend + 0.5 * std_spend
                recommended_budgets[category] = {
                    "recommended": safe_float(recommended),
                    "current_avg": safe_float(mean_spend),
                    "flexibility": safe_float(std_spend),
                    "transaction_count": int(stats.get('count', 0))
                }
                total_recommended += recommended
            
            # Allocate remaining to savings
            remaining = income - total_recommended
            if remaining > 0:
                recommended_budgets['savings'] = {
                    "recommended": safe_float(remaining),
                    "current_avg": 0,
                    "flexibility": 0,
                    "transaction_count": 0
                }
            
            # Calculate recommended savings rate
            recommended_savings_rate = max(0.1, min(0.3, savings_rate + 0.05))  # Target 10-30%
            
            return {
                "monthly_income": safe_float(income),
                "recommended_budgets": recommended_budgets,
                "recommended_savings_rate": safe_float(recommended_savings_rate),
                "recommended_savings_amount": safe_float(income * recommended_savings_rate),
                "current_savings_rate": safe_float(savings_rate),
                "total_recommended_budget": safe_float(total_recommended),
                "avg_monthly_spending": safe_float(avg_monthly_spending)
            }
            
        except Exception as e:
            logger.error(f"Error recommending budget: {e}", exc_info=True)
            return self._default_budget(income)
    
    def _default_budget(self, income: float) -> Dict[str, Any]:
        """Default budget allocation (50/30/20 rule)"""
        return {
            "monthly_income": float(income),
            "recommended_budgets": {
                "essentials": {"recommended": float(income * 0.5), "current_avg": 0, "flexibility": 0, "transaction_count": 0},
                "wants": {"recommended": float(income * 0.3), "current_avg": 0, "flexibility": 0, "transaction_count": 0},
                "savings": {"recommended": float(income * 0.2), "current_avg": 0, "flexibility": 0, "transaction_count": 0}
            },
            "recommended_savings_rate": 0.2,
            "recommended_savings_amount": float(income * 0.2),
            "current_savings_rate": 0.0,
            "total_recommended_budget": float(income),
            "avg_monthly_spending": 0.0
        }


class GoalAchievementPredictor:
    """Predict likelihood of achieving financial goals"""
    
    def predict_achievement(self, goal: Dict, income: List[Dict], expenses: List[Dict], 
                          current_savings: float) -> Dict[str, Any]:
        """Predict if user will achieve their goal"""
        try:
            target_amount = float(goal.get('target_amount', 0) or goal.get('targetAmount', 0))
            target_date = goal.get('target_date') or goal.get('targetDate')
            current_amount = float(goal.get('current_amount', 0) or goal.get('currentAmount', 0))
            
            if not target_date:
                logger.warning(f"No target date for goal: {goal}")
                return {"error": "Target date required for prediction"}
            
            try:
                target_date = pd.to_datetime(target_date)
            except Exception as e:
                logger.error(f"Error parsing target_date '{target_date}': {e}")
                return {"error": f"Invalid target date format: {target_date}"}
            
            days_remaining = (target_date - datetime.now()).days
            
            # Calculate average monthly income
            if income:
                df_income = pd.DataFrame(income)
                df_income['amount'] = pd.to_numeric(df_income['amount'], errors='coerce').fillna(0)
                avg_monthly_income = float(df_income['amount'].mean())
            else:
                avg_monthly_income = 0
            
            # Calculate average monthly expenses
            if expenses:
                df_expenses = pd.DataFrame(expenses)
                df_expenses['date'] = pd.to_datetime(df_expenses['date'], errors='coerce')
                df_expenses = df_expenses.dropna(subset=['date'])
                df_expenses['amount'] = pd.to_numeric(df_expenses['amount'], errors='coerce').fillna(0)
                monthly_expenses = df_expenses.groupby(df_expenses['date'].dt.to_period('M'))['amount'].sum()
                avg_monthly_expenses = float(monthly_expenses.mean()) if len(monthly_expenses) > 0 else 0
            else:
                avg_monthly_expenses = 0
            
            # Calculate monthly savings capacity
            monthly_savings = avg_monthly_income - avg_monthly_expenses
            
            # Calculate required monthly savings
            amount_needed = target_amount - current_amount
            
            # Check if goal is already achieved
            if amount_needed <= 0:
                return {
                    "achievable": True,
                    "probability": 1.0,
                    "required_monthly_savings": 0.0,
                    "current_monthly_savings": float(monthly_savings),
                    "shortfall": 0.0,
                    "days_remaining": int(days_remaining),
                    "amount_needed": 0.0,
                    "target_amount": float(target_amount),
                    "current_amount": float(current_amount),
                    "recommendations": ["Goal already achieved! Congratulations!"]
                }
            
            months_remaining = days_remaining / 30.0
            if months_remaining <= 0:
                # Use a very large number instead of inf for JSON compatibility
                large_number = 999999999.0
                return {
                    "achievable": False,
                    "probability": 0.0,
                    "reason": "Target date has passed",
                    "required_monthly_savings": large_number,
                    "current_monthly_savings": float(monthly_savings),
                    "shortfall": large_number,
                    "days_remaining": int(days_remaining),
                    "amount_needed": float(amount_needed),
                    "target_amount": float(target_amount),
                    "current_amount": float(current_amount),
                    "recommendations": ["Target date has passed. Consider updating your goal."]
                }
            
            # Calculate required monthly savings, handle edge case
            if months_remaining > 0:
                required_monthly_savings = amount_needed / months_remaining
            else:
                # Shouldn't reach here due to check above, but safety check
                required_monthly_savings = 999999999.0
            
            logger.info(f"Goal prediction - Target: {target_amount}, Current: {current_amount}, Needed: {amount_needed}")
            logger.info(f"Monthly income: {avg_monthly_income}, Expenses: {avg_monthly_expenses}, Savings: {monthly_savings}")
            logger.info(f"Days remaining: {days_remaining}, Months: {months_remaining}, Required/month: {required_monthly_savings}")
            
            # Predict achievement probability
            if monthly_savings <= 0:
                # No savings capacity - very low probability
                probability = 0.15  # 15% base chance
                logger.info(f"Monthly savings is {monthly_savings} (negative or zero), setting base probability to 0.15")
            elif required_monthly_savings <= monthly_savings:
                # Can achieve if current rate continues
                savings_ratio = monthly_savings / required_monthly_savings
                probability = min(0.95, 0.7 + (savings_ratio - 1.0) * 0.25)
                logger.info(f"Can achieve! Savings ratio: {savings_ratio}, Probability: {probability}")
            else:
                # Need to increase savings rate
                shortfall = required_monthly_savings - monthly_savings
                savings_ratio = monthly_savings / required_monthly_savings if required_monthly_savings > 0 else 0
                # Base probability on how close they are (0.2 to 0.5 range)
                probability = max(0.2, 0.5 - (shortfall / required_monthly_savings) * 0.3)
                logger.info(f"Shortfall: {shortfall}, Savings ratio: {savings_ratio}, Base probability: {probability}")
            
            # Adjust based on time remaining (but don't go below minimum)
            min_probability = 0.15
            if days_remaining < 30:
                probability = max(min_probability, probability * 0.85)  # Less time = lower probability
            elif days_remaining > 365:
                probability = min(1.0, probability * 1.05)  # More time = higher probability
            
            probability = min(1.0, max(min_probability, probability))
            
            # Final safety check - NEVER return 0.0 unless goal is impossible (date passed)
            original_prob = probability
            if probability <= 0:
                probability = 0.15
                logger.warning(f"Probability was {original_prob}, setting to minimum 0.15")
            elif probability < 0.15:
                probability = 0.15
                logger.warning(f"Probability was {original_prob}, setting to minimum 0.15")
            
            # Double-check it's not 0
            final_probability = max(0.15, float(probability))
            
            logger.info(f"Final probability: {final_probability} (was {original_prob})")
            
            return {
                "achievable": final_probability >= 0.5,
                "probability": final_probability,
                "required_monthly_savings": safe_float(required_monthly_savings),
                "current_monthly_savings": safe_float(monthly_savings),
                "shortfall": safe_float(max(0, required_monthly_savings - monthly_savings)),
                "days_remaining": int(days_remaining),
                "amount_needed": safe_float(amount_needed),
                "target_amount": safe_float(target_amount),
                "current_amount": safe_float(current_amount),
                "recommendations": self._get_recommendations(final_probability, monthly_savings, required_monthly_savings)
            }
            
        except Exception as e:
            logger.error(f"Error predicting goal achievement: {e}", exc_info=True)
            return {"error": str(e)}
    
    def _get_recommendations(self, probability: float, current: float, required: float) -> List[str]:
        """Get recommendations based on prediction"""
        recommendations = []
        
        if probability < 0.5:
            if current < required:
                shortfall = required - current
                recommendations.append(f"Increase monthly savings by ₹{shortfall:.2f}")
                recommendations.append("Consider reducing non-essential expenses")
                recommendations.append("Look for additional income sources")
            else:
                recommendations.append("Consider extending the target date")
        elif probability < 0.7:
            recommendations.append("Continue current savings rate")
            recommendations.append("Monitor expenses closely")
        else:
            recommendations.append("You're on track! Keep it up!")
            if probability > 0.9:
                recommendations.append("Consider increasing the goal amount")
        
        return recommendations


# Initialize ML services
expense_forecaster = ExpenseForecaster()
anomaly_detector = AnomalyDetector()
expense_classifier = ExpenseClassifier()
budget_recommender = BudgetRecommender()
goal_predictor = GoalAchievementPredictor()

