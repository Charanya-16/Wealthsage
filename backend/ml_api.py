"""
ML API endpoints for WealthSage
Provides machine learning capabilities through REST API
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from database import db
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from auth_google import get_current_user_from_session
from ml_models import (
    expense_forecaster, anomaly_detector, expense_classifier,
    budget_recommender, goal_predictor
)
from security_middleware import rate_limit_api, rate_limit_ml
import logging

logger = logging.getLogger(__name__)

# Create router
router = APIRouter(prefix="/api/ml", tags=["machine-learning"])

# Data models
class ForecastRequest(BaseModel):
    days_ahead: int = 30

class ClassifyRequest(BaseModel):
    description: str

@router.post("/expenses/forecast")
@rate_limit_ml()
async def forecast_expenses(
    request: Request,
    forecast_request: ForecastRequest,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Forecast future expenses based on historical patterns"""
    try:
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Validate days_ahead
        if forecast_request.days_ahead < 1 or forecast_request.days_ahead > 365:
            raise HTTPException(status_code=400, detail="days_ahead must be between 1 and 365")
        
        expenses = db.get_user_expenses(user_id)
        
        # Convert to list of dicts
        expenses_list = [dict(exp) for exp in expenses]
        
        # Use the model's configured minimum so API message and model expectations are consistent
        min_needed = expense_forecaster.min_training_samples if hasattr(expense_forecaster, 'min_training_samples') else 10
        if len(expenses_list) < min_needed:
            return {
                "success": False,
                "message": f"Insufficient expense data for forecasting. Need at least {min_needed} expense records.",
                "predictions": [],
                "days_ahead": forecast_request.days_ahead
            }
        
        # Train model if needed
        if not expense_forecaster.is_trained:
            training_result = expense_forecaster.train(expenses_list)
            if "error" in training_result:
                logger.warning(f"Model training failed: {training_result.get('error')}")
        
        # Get predictions
        predictions = expense_forecaster.predict(expenses_list, forecast_request.days_ahead)
        
        # Check if predictions are valid
        if not predictions or len(predictions) == 0:
            logger.warning(f"No predictions returned for user {user_id}. Expenses count: {len(expenses_list)}")
            return {
                "success": False,
                "message": "Unable to generate predictions. The model may need more training data or there was an error.",
                "predictions": [],
                "days_ahead": forecast_request.days_ahead,
                "total_predictions": 0
            }
        
        # Check if all predictions are zero (might indicate model issue)
        total_predicted = sum(p.get('predicted_amount', 0) for p in predictions)
        if total_predicted == 0:
            logger.warning(f"All predictions are zero for user {user_id}. This might indicate insufficient training data.")
            return {
                "success": False,
                "message": "Predictions are all zero. This usually means the model needs more diverse expense data to learn patterns.",
                "predictions": predictions,
                "days_ahead": forecast_request.days_ahead,
                "total_predictions": len(predictions)
            }
        
        logger.info(f"Generated {len(predictions)} predictions for user {user_id}, total: {total_predicted}")
        
        return {
            "success": True,
            "predictions": predictions,
            "days_ahead": forecast_request.days_ahead,
            "total_predictions": len(predictions)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error forecasting expenses: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to forecast expenses: {str(e)}")

@router.get("/expenses/anomalies")
@rate_limit_ml()
async def get_expense_anomalies(
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Detect anomalous expenses"""
    try:
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        expenses = db.get_user_expenses(user_id)
        expenses_list = [dict(exp) for exp in expenses]
        
        if len(expenses_list) < 10:
            return {
                "success": True,
                "anomalies": [],
                "count": 0,
                "message": "Insufficient data for anomaly detection. Need at least 10 expense records."
            }
        
        anomalies = anomaly_detector.detect_anomalies(expenses_list)
        
        return {
            "success": True,
            "anomalies": anomalies,
            "count": len(anomalies)
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error detecting anomalies: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to detect anomalies: {str(e)}")

@router.post("/expenses/classify")
@rate_limit_ml()
async def classify_expense(
    request: Request,
    classify_request: ClassifyRequest,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Auto-categorize expense from description"""
    try:
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        if not classify_request.description or len(classify_request.description.strip()) == 0:
            raise HTTPException(status_code=400, detail="Description cannot be empty")
        
        expenses = db.get_user_expenses(user_id)
        expenses_list = [dict(exp) for exp in expenses]
        
        # Train model if needed
        if not expense_classifier.is_trained:
            if len(expenses_list) < 20:
                return {
                    "success": False,
                    "error": "Insufficient data for classification. Need at least 20 expense records with descriptions and categories.",
                    "prediction": None
                }
            
            result = expense_classifier.train(expenses_list)
            if "error" in result:
                return {
                    "success": False,
                    "error": result["error"],
                    "prediction": None
                }
        
        # Predict category
        prediction = expense_classifier.predict_category(classify_request.description)
        
        if "error" in prediction:
            return {
                "success": False,
                "error": prediction["error"],
                "prediction": None
            }
        
        return {
            "success": True,
            "prediction": prediction
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error classifying expense: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to classify expense: {str(e)}")

@router.get("/budget/recommendations")
@rate_limit_ml()
async def get_budget_recommendations(
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get ML-based budget recommendations"""
    try:
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        income_data = db.get_user_income_sources(user_id)
        expenses_data = db.get_user_expenses(user_id)
        
        total_income = sum(entry.get('amount', 0) for entry in income_data)
        expenses_list = [dict(exp) for exp in expenses_data]
        goals_list = [dict(goal) for goal in db.get_user_goals(user_id)]
        
        if total_income <= 0:
            return {
                "success": False,
                "error": "No income data available. Please add income sources first.",
                "recommendations": None
            }
        
        recommendations = budget_recommender.recommend_budget(
            total_income, expenses_list, goals_list
        )
        
        return {
            "success": True,
            "recommendations": recommendations
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting budget recommendations: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to get budget recommendations: {str(e)}")

@router.get("/goals/{goal_id}/predict")
@rate_limit_ml()
async def predict_goal_achievement(
    request: Request,
    goal_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Predict likelihood of achieving a goal"""
    try:
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        goals = db.get_user_goals(user_id)
        # Try to find goal by ID (handle both string and int IDs)
        goal = None
        for g in goals:
            goal_db_id = g.get('id')
            # Convert both to int for comparison
            try:
                if int(goal_db_id) == int(goal_id):
                    goal = g
                    break
            except (ValueError, TypeError):
                # If conversion fails, try string comparison
                if str(goal_db_id) == str(goal_id):
                    goal = g
                    break
        
        if not goal:
            logger.warning(f"Goal {goal_id} not found for user {user_id}. Available goals: {[g.get('id') for g in goals]}")
            raise HTTPException(status_code=404, detail="Goal not found")
        
        income_data = db.get_user_income_sources(user_id)
        expenses_data = db.get_user_expenses(user_id)
        user_profile = db.get_user_by_id(user_id)
        
        income_list = [dict(inc) for inc in income_data]
        expenses_list = [dict(exp) for exp in expenses_data]
        current_savings = user_profile.get('current_savings', 0) if user_profile else 0
        
        logger.info(f"Predicting goal {goal_id} for user {user_id}")
        logger.info(f"Goal data: {goal}")
        logger.info(f"Income entries: {len(income_list)}, Expense entries: {len(expenses_list)}")
        
        prediction = goal_predictor.predict_achievement(
            dict(goal), income_list, expenses_list, current_savings
        )
        
        logger.info(f"Prediction result: {prediction}")
        
        if "error" in prediction:
            return {
                "success": False,
                "error": prediction["error"],
                "prediction": None
            }
        
        return {
            "success": True,
            "goal_id": goal_id,
            "prediction": prediction
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error predicting goal achievement: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to predict goal achievement: {str(e)}")

@router.post("/expenses/train-classifier")
@rate_limit_ml()
async def train_expense_classifier(
    request: Request,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Train the expense classifier model"""
    try:
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        expenses = db.get_user_expenses(user_id)
        expenses_list = [dict(exp) for exp in expenses]
        
        if len(expenses_list) < 20:
            return {
                "success": False,
                "error": f"Insufficient data for training. Need at least 20 expense records with descriptions and categories.",
                "training_result": None
            }
        
        result = expense_classifier.train(expenses_list)
        
        if "error" in result:
            return {
                "success": False,
                "error": result["error"],
                "training_result": None
            }
        
        return {
            "success": True,
            "training_result": result
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error training expense classifier: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Failed to train classifier: {str(e)}")

@router.get("/health")
async def ml_health_check():
    """Check ML models health status"""
    try:
        return {
            "status": "healthy",
            "models": {
                "expense_forecaster": {
                    "trained": expense_forecaster.is_trained,
                    "model_path": expense_forecaster.model_path
                },
                "expense_classifier": {
                    "trained": expense_classifier.is_trained,
                    "model_path": expense_classifier.model_path
                },
                "anomaly_detector": {
                    "trained": anomaly_detector.is_trained
                }
            }
        }
    except Exception as e:
        logger.error(f"Error in ML health check: {e}")
        return {
            "status": "unhealthy",
            "error": str(e)
        }

