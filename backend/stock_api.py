"""
Stock Market API endpoints for WealthSage
Handles stock tracking, portfolio management, and market data
"""

from fastapi import APIRouter, HTTPException, Depends, Request
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from database import db
from external_apis import stock_provider
from stock_recommendations import recommendation_engine
import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(__file__)))
from security_middleware import rate_limit_stocks
from auth_google import get_current_user_from_session

# Create router
router = APIRouter(prefix="/api/stocks", tags=["stocks"])

# Data models
class StockHolding(BaseModel):
    id: Optional[str] = None
    userId: Optional[str] = None  # Will be set from session
    symbol: str
    companyName: str
    shares: float
    averagePrice: float
    currentPrice: Optional[float] = None
    totalValue: Optional[float] = None
    gainLoss: Optional[float] = None
    gainLossPercent: Optional[float] = None
    purchaseDate: str
    notes: Optional[str] = None
    timestamp: Optional[str] = None
    updatedAt: Optional[str] = None

class StockHoldingResponse(BaseModel):
    id: str
    userId: str
    symbol: str
    companyName: str
    shares: float
    averagePrice: float
    currentPrice: float
    totalValue: float
    gainLoss: float
    gainLossPercent: float
    purchaseDate: str
    notes: Optional[str] = None
    timestamp: str
    updatedAt: Optional[str] = None

class WatchlistItem(BaseModel):
    id: Optional[str] = None
    userId: str
    symbol: str
    companyName: str
    targetPrice: Optional[float] = None
    notes: Optional[str] = None
    addedDate: str
    timestamp: Optional[str] = None

class WatchlistItemResponse(BaseModel):
    id: str
    userId: str
    symbol: str
    companyName: str
    currentPrice: float
    targetPrice: Optional[float] = None
    priceChange: float
    priceChangePercent: float
    notes: Optional[str] = None
    addedDate: str
    timestamp: str

def generate_id():
    """Generate a unique ID for entries"""
    return str(int(datetime.now().timestamp() * 1000))

# Real stock price data using external APIs
async def get_stock_price(symbol: str) -> Dict[str, Any]:
    """Get real stock price data from external APIs"""
    return await stock_provider.get_stock_price(symbol)

async def create_stock_holding_response(holding_data: dict) -> StockHoldingResponse:
    """Create a StockHoldingResponse with calculated fields"""
    try:
        # Get current price
        current_price_data = await get_stock_price(holding_data['symbol'])
        if not current_price_data or current_price_data.get('price', 0) == 0:
            # No price data available - use average price as fallback
            current_price = holding_data['purchase_price']
            total_value = holding_data['shares'] * current_price
            gain_loss = 0
            gain_loss_percent = 0
        else:
            current_price = current_price_data['price']
            total_value = holding_data['shares'] * current_price
            gain_loss = total_value - (holding_data['shares'] * holding_data['purchase_price'])
            gain_loss_percent = (gain_loss / (holding_data['shares'] * holding_data['purchase_price'])) * 100
        
        return StockHoldingResponse(
            id=str(holding_data['id']),
            userId=str(holding_data['user_id']),
            symbol=holding_data['symbol'],
            companyName=holding_data['company_name'],
            shares=holding_data['shares'],
            averagePrice=holding_data['purchase_price'],
            currentPrice=current_price,
            totalValue=total_value,
            gainLoss=gain_loss,
            gainLossPercent=gain_loss_percent,
            purchaseDate=holding_data['purchase_date'],
            notes=holding_data.get('notes'),
            timestamp=holding_data['created_at'],
            updatedAt=holding_data.get('updated_at')
        )
    except Exception as e:
        # If unable to get price, use average price
        return StockHoldingResponse(
            id=str(holding_data['id']),
            userId=str(holding_data['user_id']),
            symbol=holding_data['symbol'],
            companyName=holding_data['company_name'],
            shares=holding_data['shares'],
            averagePrice=holding_data['purchase_price'],
            currentPrice=holding_data['purchase_price'],
            totalValue=holding_data['shares'] * holding_data['purchase_price'],
            gainLoss=0,
            gainLossPercent=0,
            purchaseDate=holding_data['purchase_date'],
            notes=holding_data.get('notes'),
            timestamp=holding_data['created_at'],
            updatedAt=holding_data.get('updated_at')
        )

async def create_watchlist_response(watchlist_data: dict) -> WatchlistItemResponse:
    """Create a WatchlistItemResponse with current price data"""
    try:
        # Get current price
        current_price_data = await get_stock_price(watchlist_data['symbol'])
        
        if not current_price_data or current_price_data.get('price', 0) == 0:
            # No price data available
            current_price = 0
            price_change = 0
            price_change_percent = 0
        else:
            current_price = current_price_data['price']
            price_change = current_price_data['change']
            price_change_percent = current_price_data['changePercent']
    except Exception as e:
        # If unable to get price
        current_price = 0
        price_change = 0
        price_change_percent = 0
    
    return WatchlistItemResponse(
        id=str(watchlist_data['id']),
        userId=str(watchlist_data['user_id']),
        symbol=watchlist_data['symbol'],
        companyName=watchlist_data['company_name'],
        currentPrice=current_price,
        targetPrice=watchlist_data.get('target_price'),
        priceChange=price_change,
        priceChangePercent=price_change_percent,
        notes=watchlist_data.get('notes'),
        addedDate=watchlist_data['created_at'][:10],
        timestamp=watchlist_data['created_at']
    )

# Portfolio Management Endpoints
@router.post("/holdings", response_model=StockHoldingResponse)
@rate_limit_stocks()
async def add_stock_holding(
    request: Request,
    holding: StockHolding,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Add a new stock holding to portfolio"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Generate ID and timestamp
        holding.id = generate_id()
        holding.timestamp = datetime.now().isoformat()
        holding.userId = user_id  # Set from session
        
        # Calculate values
        total_investment = holding.shares * holding.averagePrice
        
        # Insert into database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO stock_holdings (
                    user_id, symbol, company_name, shares, purchase_price, 
                    purchase_date, total_investment, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                holding.symbol,
                holding.companyName,
                holding.shares,
                holding.averagePrice,
                holding.purchaseDate,
                total_investment,
                holding.notes or '',
                holding.timestamp,
                holding.timestamp
            ))
            conn.commit()
        
        # Return holding with calculated fields
        holding_dict = holding.dict()
        holding_dict['id'] = holding.id
        holding_dict['user_id'] = holding.userId
        holding_dict['company_name'] = holding.companyName
        holding_dict['purchase_price'] = holding.averagePrice
        holding_dict['purchase_date'] = holding.purchaseDate
        holding_dict['created_at'] = holding.timestamp
        holding_dict['updated_at'] = holding.timestamp
        
        return await create_stock_holding_response(holding_dict)
    
    except Exception as e:
        print(f"Error adding stock holding: {e}")
        raise HTTPException(status_code=500, detail="Failed to add stock holding")

@router.get("/holdings", response_model=List[StockHoldingResponse])
async def get_stock_holdings(
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get all stock holdings for authenticated user"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        holdings_data = db.get_user_stock_holdings(user_id)
        
        # Convert to response format
        holdings = []
        for holding in holdings_data:
            holdings.append(await create_stock_holding_response(holding))
        
        # Sort by symbol
        holdings.sort(key=lambda x: x.symbol)
        
        return holdings
    
    except Exception as e:
        print(f"Error fetching stock holdings: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch stock holdings")

@router.put("/holdings/{holding_id}", response_model=StockHoldingResponse)
async def update_stock_holding(
    holding_id: str,
    holding: StockHolding,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Update an existing stock holding"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        holding.userId = user_id  # Set from session
        
        # Calculate total_investment
        total_investment = holding.shares * holding.averagePrice
        
        # Update in database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                UPDATE stock_holdings SET 
                    symbol = ?, company_name = ?, shares = ?, 
                    purchase_price = ?, purchase_date = ?, total_investment = ?, notes = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
            ''', (
                holding.symbol,
                holding.companyName,
                holding.shares,
                holding.averagePrice,
                holding.purchaseDate,
                total_investment,
                holding.notes or '',
                datetime.now().isoformat(),
                holding_id,
                user_id
            ))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Stock holding not found")
            
            conn.commit()
        
        # Return updated holding
        holding.id = holding_id
        holding.updatedAt = datetime.now().isoformat()
        
        holding_dict = holding.dict()
        holding_dict['id'] = holding.id
        holding_dict['user_id'] = holding.userId
        holding_dict['company_name'] = holding.companyName
        holding_dict['purchase_price'] = holding.averagePrice
        holding_dict['purchase_date'] = holding.purchaseDate
        holding_dict['created_at'] = holding.timestamp
        holding_dict['updated_at'] = holding.updatedAt
        
        return await create_stock_holding_response(holding_dict)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error updating stock holding: {e}")
        raise HTTPException(status_code=500, detail="Failed to update stock holding")

@router.delete("/holdings/{holding_id}")
async def delete_stock_holding(
    holding_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Delete a stock holding"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                DELETE FROM stock_holdings WHERE id = ? AND user_id = ?
            ''', (holding_id, user_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Stock holding not found or access denied")
            
            conn.commit()
        
        return {"message": "Stock holding deleted successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error deleting stock holding: {e}")
        raise HTTPException(status_code=500, detail="Failed to delete stock holding")

# Watchlist Management Endpoints
@router.post("/watchlist", response_model=WatchlistItemResponse)
@rate_limit_stocks()
async def add_to_watchlist(
    request: Request,
    item: WatchlistItem,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Add a stock to watchlist"""
    try:
        # Get user ID from session
        user_id = str(current_user.get('id'))
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        item.userId = user_id  # Set from session
        
        # Check if already in watchlist
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT id FROM stock_watchlist WHERE user_id = ? AND symbol = ?
            ''', (user_id, item.symbol))
            
            if cursor.fetchone():
                raise HTTPException(status_code=400, detail="Stock already in watchlist")
        
        # Generate ID and timestamp
        item.id = generate_id()
        item.timestamp = datetime.now().isoformat()
        
        # Insert into database
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO stock_watchlist (
                    user_id, symbol, company_name, target_price, 
                    notes, created_at
                ) VALUES (?, ?, ?, ?, ?, ?)
            ''', (
                user_id,
                item.symbol,
                item.companyName,
                item.targetPrice,
                item.notes or '',
                item.timestamp
            ))
            conn.commit()
        
        # Return watchlist item with calculated fields
        item_dict = item.dict()
        item_dict['id'] = item.id
        item_dict['user_id'] = user_id
        item_dict['company_name'] = item.companyName
        item_dict['target_price'] = item.targetPrice
        item_dict['created_at'] = item.timestamp
        
        return await create_watchlist_response(item_dict)
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error adding to watchlist: {e}")
        raise HTTPException(status_code=500, detail="Failed to add to watchlist")

@router.get("/watchlist", response_model=List[WatchlistItemResponse])
async def get_watchlist(
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Get authenticated user's watchlist"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        # Get data from database
        watchlist_data = db.get_user_stock_watchlist(user_id)
        
        # Convert to response format
        items = []
        for item in watchlist_data:
            items.append(await create_watchlist_response(item))
        
        # Sort by added date (newest first)
        items.sort(key=lambda x: x.addedDate, reverse=True)
        
        return items
    
    except Exception as e:
        print(f"Error fetching watchlist: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch watchlist")

@router.delete("/watchlist/{item_id}")
async def remove_from_watchlist(
    item_id: str,
    current_user: Dict[str, Any] = Depends(get_current_user_from_session)
):
    """Remove a stock from watchlist"""
    try:
        # Get user ID from session
        user_id = current_user.get('id')
        if not user_id:
            raise HTTPException(status_code=401, detail="User not authenticated")
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                DELETE FROM stock_watchlist WHERE id = ? AND user_id = ?
            ''', (item_id, user_id))
            
            if cursor.rowcount == 0:
                raise HTTPException(status_code=404, detail="Watchlist item not found or access denied")
            
            conn.commit()
        
        return {"message": "Removed from watchlist successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error removing from watchlist: {e}")
        raise HTTPException(status_code=500, detail="Failed to remove from watchlist")

# Market Data Endpoints
@router.get("/quote/{symbol}")
@rate_limit_stocks()
async def get_stock_quote(request: Request, symbol: str):
    """Get current stock quote"""
    try:
        quote_data = await get_stock_price(symbol)
        if not quote_data or quote_data.get('price', 0) == 0:
            raise HTTPException(status_code=404, detail=f"No price data found for {symbol}. The symbol may be delisted or incorrect.")
        
        return {
            "symbol": symbol.upper(),
            "companyName": quote_data["name"],
            "currentPrice": quote_data["price"],
            "change": quote_data["change"],
            "changePercent": quote_data["changePercent"],
            "timestamp": quote_data["lastUpdated"]
        }
    except ValueError as e:
        # No data available for this symbol
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        print(f"Error getting stock quote: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to get stock quote: {str(e)}")

@router.get("/portfolio/stats/{user_id}")
async def get_portfolio_stats(user_id: str):
    """Get portfolio statistics for a user"""
    try:
        # Get holdings data
        holdings_data = db.get_user_stock_holdings(user_id)
        
        if not holdings_data:
            return {
                "totalValue": 0,
                "totalGainLoss": 0,
                "totalGainLossPercent": 0,
                "holdingsCount": 0,
                "topGainers": [],
                "topLosers": []
            }
        
        # Calculate portfolio stats
        total_invested = sum(holding.get('shares', 0) * holding.get('purchase_price', 0) for holding in holdings_data)
        total_current_value = 0
        total_gain_loss = 0
        
        holdings_with_prices = []
        for holding in holdings_data:
            current_price_data = await get_stock_price(holding['symbol'])
            current_price = current_price_data['price']
            current_value = holding['shares'] * current_price
            gain_loss = current_value - (holding['shares'] * holding['purchase_price'])
            
            total_current_value += current_value
            total_gain_loss += gain_loss
            
            holdings_with_prices.append({
                'symbol': holding['symbol'],
                'companyName': holding['company_name'],
                'shares': holding['shares'],
                'currentValue': current_value,
                'gainLoss': gain_loss,
                'gainLossPercent': (gain_loss / (holding['shares'] * holding['purchase_price'])) * 100
            })
        
        total_gain_loss_percent = (total_gain_loss / total_invested) * 100 if total_invested > 0 else 0
        
        # Sort by gain/loss
        holdings_with_prices.sort(key=lambda x: x['gainLoss'], reverse=True)
        top_gainers = holdings_with_prices[:3]
        top_losers = holdings_with_prices[-3:]
        
        return {
            "totalValue": total_current_value,
            "totalInvested": total_invested,
            "totalGainLoss": total_gain_loss,
            "totalGainLossPercent": total_gain_loss_percent,
            "holdingsCount": len(holdings_data),
            "topGainers": top_gainers,
            "topLosers": top_losers
        }
    
    except Exception as e:
        print(f"Error calculating portfolio stats: {e}")
        raise HTTPException(status_code=500, detail="Failed to calculate portfolio statistics")

# Stock Recommendation Endpoints
@router.get("/recommendations/{user_id}")
@rate_limit_stocks()
async def get_stock_recommendations(request: Request, user_id: str, user_role: str = "student"):
    """Get personalized stock recommendations for a user"""
    try:
        recommendations = await recommendation_engine.get_recommendations(user_id, user_role)
        return recommendations
    except Exception as e:
        print(f"Error getting stock recommendations: {e}")
        raise HTTPException(status_code=500, detail="Failed to get stock recommendations")

@router.get("/trending")
async def get_trending_stocks():
    """Get currently trending stocks"""
    try:
        trending = await recommendation_engine._get_trending_stocks()
        return {"trending_stocks": trending, "timestamp": datetime.now().isoformat()}
    except Exception as e:
        print(f"Error getting trending stocks: {e}")
        raise HTTPException(status_code=500, detail="Failed to get trending stocks")

@router.get("/sector-analysis")
async def get_sector_analysis():
    """Get sector performance analysis"""
    try:
        sector_performance = await recommendation_engine._get_sector_performance()
        return {"sector_performance": sector_performance, "timestamp": datetime.now().isoformat()}
    except Exception as e:
        print(f"Error getting sector analysis: {e}")
        raise HTTPException(status_code=500, detail="Failed to get sector analysis")

@router.get("/search")
async def search_stocks(query: str):
    """Search for stocks by name or symbol"""
    try:
        results = await stock_provider.search_stocks(query)
        return {"results": results, "query": query}
    except Exception as e:
        print(f"Error searching stocks: {e}")
        raise HTTPException(status_code=500, detail="Failed to search stocks")

# Health check endpoint
@router.get("/health")
async def health_check():
    """Health check for stocks API"""
    return {"status": "healthy", "service": "stocks_api", "timestamp": datetime.now().isoformat()}