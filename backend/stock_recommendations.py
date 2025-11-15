"""
Stock Recommendation Engine for WealthSage
Provides personalized stock recommendations based on user profile and risk tolerance
"""

from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import asyncio
import logging
from external_apis import stock_provider
from database import db

logger = logging.getLogger(__name__)

class StockRecommendationEngine:
    """Stock recommendation engine with rule-based and ML capabilities"""
    
    def __init__(self):
        self.risk_profiles = {
            "conservative": {
                "max_volatility": 0.15,
                "preferred_sectors": ["utilities", "consumer_staples", "healthcare"],
                "min_market_cap": 10000000000,  # 10B
                "min_dividend_yield": 0.02
            },
            "moderate": {
                "max_volatility": 0.25,
                "preferred_sectors": ["technology", "finance", "healthcare", "consumer_discretionary"],
                "min_market_cap": 1000000000,  # 1B
                "min_dividend_yield": 0.01
            },
            "aggressive": {
                "max_volatility": 0.50,
                "preferred_sectors": ["technology", "biotech", "energy", "materials"],
                "min_market_cap": 100000000,  # 100M
                "min_dividend_yield": 0.0
            }
        }
        
        # Popular stocks by sector for recommendations (US and Indian markets)
        self.sector_stocks = {
            "technology": {
                "us": ["AAPL", "MSFT", "GOOGL", "AMZN", "META", "NVDA", "NFLX", "ADBE"],
                "india": ["TCS", "INFY", "WIPRO", "HCLTECH", "TECHM", "LTIM", "COFORGE", "PERSISTENT", "ZENSAR"]
            },
            "finance": {
                "us": ["JPM", "BAC", "WFC", "GS", "MS", "C", "AXP", "V"],
                "india": ["HDFCBANK", "ICICIBANK", "SBIN", "AXISBANK", "KOTAKBANK", "INDUSINDBK", "BAJFINANCE", "BANDHANBNK"]
            },
            "healthcare": {
                "us": ["JNJ", "PFE", "UNH", "ABBV", "MRK", "TMO", "ABT", "DHR"],
                "india": ["SUNPHARMA", "DRREDDY", "CIPLA", "LUPIN", "TORNTPHARM", "DIVISLAB", "BIOCON"]
            },
            "consumer_staples": {
                "us": ["PG", "KO", "PEP", "WMT", "CL", "KMB", "GIS", "K"],
                "india": ["ITC", "HINDUNILVR", "NESTLEIND", "BRITANNIA", "DABUR", "MARICO", "COLPAL", "GODREJCP", "TATACONSUM"]
            },
            "utilities": {
                "us": ["NEE", "DUK", "SO", "AEP", "EXC", "XEL", "SRE", "PEG"],
                "india": ["NTPC", "POWERGRID", "TATAPOWER", "ADANIGREEN"]
            },
            "energy": {
                "us": ["XOM", "CVX", "COP", "EOG", "SLB", "OXY", "PSX", "VLO"],
                "india": ["RELIANCE", "ONGC", "GAIL", "HPCL", "BPCL", "IOC", "PETRONET", "COALINDIA"]
            },
            "materials": {
                "us": ["LIN", "APD", "SHW", "ECL", "DD", "PPG", "NEM", "FCX"],
                "india": ["ULTRACEMCO", "ACC", "SHREECEM", "AMBUJACEM", "JSWSTEEL", "TATASTEEL", "HINDALCO", "VEDL", "JINDALSTEEL", "NALCO"]
            },
            "consumer_discretionary": {
                "us": ["TSLA", "HD", "MCD", "NKE", "SBUX", "LOW", "TJX", "BKNG"],
                "india": ["MARUTI", "TATAMOTORS", "M&M", "TITAN", "DMART", "TRENT", "MARICO"]
            }
        }
    
    async def get_recommendations(self, user_id: str, user_role: str = "student") -> Dict[str, Any]:
        """Get personalized stock recommendations for a user"""
        try:
            # Get user's current portfolio
            current_holdings = db.get_user_stock_holdings(user_id)
            current_symbols = [holding['symbol'] for holding in current_holdings]
            
            # Determine risk profile based on user role and portfolio
            risk_profile = self._determine_risk_profile(user_role, current_holdings)
            
            # Get sector diversification analysis
            sector_analysis = self._analyze_sector_diversification(current_holdings)
            
            # Generate recommendations
            recommendations = await self._generate_recommendations(
                risk_profile, sector_analysis, current_symbols, user_role
            )
            
            # Get trending stocks
            trending_stocks = await self._get_trending_stocks()
            
            # Get sector analysis
            sector_performance = await self._get_sector_performance()
            
            return {
                "user_id": user_id,
                "risk_profile": risk_profile,
                "recommendations": recommendations,
                "trending_stocks": trending_stocks,
                "sector_analysis": sector_performance,
                "portfolio_analysis": sector_analysis,
                "generated_at": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"Error generating recommendations for user {user_id}: {e}")
            return self._get_fallback_recommendations(user_role)
    
    def _determine_risk_profile(self, user_role: str, current_holdings: List[Dict]) -> str:
        """Determine user's risk profile based on role and current holdings"""
        # Base risk profile on user role
        role_risk_mapping = {
            "student": "moderate",
            "professional": "moderate", 
            "homemaker": "conservative",
            "elderly": "conservative"
        }
        
        base_risk = role_risk_mapping.get(user_role.lower(), "moderate")
        
        # Adjust based on current portfolio
        if current_holdings:
            # If user has many high-volatility stocks, they might be aggressive
            high_vol_stocks = ["TSLA", "NVDA", "META", "NFLX"]
            high_vol_count = sum(1 for holding in current_holdings 
                               if holding['symbol'] in high_vol_stocks)
            
            if high_vol_count > len(current_holdings) * 0.5:
                return "aggressive"
            elif high_vol_count == 0 and len(current_holdings) > 3:
                return "conservative"
        
        return base_risk
    
    def _analyze_sector_diversification(self, holdings: List[Dict]) -> Dict[str, Any]:
        """Analyze current portfolio sector diversification"""
        sector_counts = {}
        total_value = 0
        
        for holding in holdings:
            symbol = holding['symbol']
            sector = self._get_stock_sector(symbol)
            if sector:
                sector_counts[sector] = sector_counts.get(sector, 0) + 1
                total_value += holding.get('shares', 0) * holding.get('purchase_price', 0)
        
        return {
            "sector_distribution": sector_counts,
            "total_holdings": len(holdings),
            "diversification_score": min(len(sector_counts) / 5, 1.0),  # Max score of 1.0
            "recommended_sectors": self._get_recommended_sectors(sector_counts)
        }
    
    def _get_stock_sector(self, symbol: str) -> Optional[str]:
        """Get sector for a stock symbol (simplified mapping - US and Indian stocks)"""
        sector_mapping = {
            # US technology
            "AAPL": "technology", "MSFT": "technology", "GOOGL": "technology",
            "AMZN": "technology", "META": "technology", "NVDA": "technology",
            "NFLX": "technology", "ADBE": "technology",
            # US finance
            "JPM": "finance", "BAC": "finance", "WFC": "finance",
            # US healthcare
            "JNJ": "healthcare", "PFE": "healthcare", "UNH": "healthcare",
            # US consumer staples
            "PG": "consumer_staples", "KO": "consumer_staples", "WMT": "consumer_staples",
            # US consumer discretionary
            "TSLA": "consumer_discretionary", "HD": "consumer_discretionary",
            # US energy
            "XOM": "energy", "CVX": "energy",
            # Indian technology
            "TCS": "technology", "INFY": "technology", "HCLTECH": "technology",
            "WIPRO": "technology", "TECHM": "technology",
            # Indian finance
            "HDFCBANK": "finance", "ICICIBANK": "finance", "SBIN": "finance",
            "AXISBANK": "finance", "BAJFINANCE": "finance",
            # Indian consumer staples
            "ITC": "consumer_staples", "HUL": "consumer_staples", "NESTLEIND": "consumer_staples",
            "BRITANNIA": "consumer_staples",
            # Indian energy
            "RELIANCE": "energy", "ONGC": "energy",
            # Indian healthcare
            "SUNPHARMA": "healthcare", "DRREDDY": "healthcare", "CIPLA": "healthcare", "LUPIN": "healthcare",
            "TORNTPHARM": "healthcare", "DIVISLAB": "healthcare", "BIOCON": "healthcare",
            # Indian consumer staples
            "ITC": "consumer_staples", "HINDUNILVR": "consumer_staples", "NESTLEIND": "consumer_staples",
            "BRITANNIA": "consumer_staples", "MARICO": "consumer_staples", "COLPAL": "consumer_staples",
            "GODREJCP": "consumer_staples", "TATACONSUM": "consumer_staples", "DABUR": "consumer_staples",
            # Indian banking
            "HDFCBANK": "finance", "ICICIBANK": "finance", "SBIN": "finance", "AXISBANK": "finance",
            "BAJFINANCE": "finance", "KOTAKBANK": "finance", "INDUSINDBK": "finance", "BANDHANBNK": "finance",
            "PNB": "finance",
            # Indian energy
            "RELIANCE": "energy", "ONGC": "energy", "GAIL": "energy", "IOC": "energy",
            "HPCL": "energy", "BPCL": "energy", "PETRONET": "energy", "COALINDIA": "energy",
            # Indian materials/steel
            "JSWSTEEL": "materials", "TATASTEEL": "materials", "HINDALCO": "materials",
            "VEDL": "materials", "JINDALSTEEL": "materials", "NALCO": "materials",
            # Indian cement
            "ULTRACEMCO": "materials", "ACC": "materials", "SHREECEM": "materials", "AMBUJACEM": "materials",
            "GRASIM": "materials",
            # Indian consumer discretionary
            "MARUTI": "consumer_discretionary", "TATAMOTORS": "consumer_discretionary", "M&M": "consumer_discretionary",
            "TITAN": "consumer_discretionary", "DMART": "consumer_discretionary", "TRENT": "consumer_discretionary",
            # Indian utilities
            "NTPC": "utilities", "POWERGRID": "utilities", "TATAPOWER": "utilities"
        }
        return sector_mapping.get(symbol, "unknown")
    
    def _get_recommended_sectors(self, current_sectors: Dict[str, int]) -> List[str]:
        """Get recommended sectors for diversification"""
        all_sectors = set(self.sector_stocks.keys())
        current_sectors_set = set(current_sectors.keys())
        missing_sectors = all_sectors - current_sectors_set
        
        # Prioritize sectors with good fundamentals
        priority_sectors = ["technology", "finance", "healthcare", "consumer_staples"]
        recommended = [s for s in priority_sectors if s in missing_sectors]
        recommended.extend([s for s in missing_sectors if s not in recommended])
        
        return recommended[:3]  # Top 3 recommendations
    
    async def _generate_recommendations(self, risk_profile: str, sector_analysis: Dict, 
                                      current_symbols: List[str], user_role: str) -> List[Dict[str, Any]]:
        """Generate specific stock recommendations - includes both US and Indian stocks"""
        recommendations = []
        risk_config = self.risk_profiles[risk_profile]
        
        # Get stocks from recommended sectors
        recommended_sectors = sector_analysis.get("recommended_sectors", [])
        
        # Determine market preference based on user role (Indian users prefer Indian stocks)
        market_preference = "india" if user_role in ["homemaker", "elderly"] else "us"
        
        for sector in recommended_sectors[:2]:  # Limit to 2 sectors
            sector_data = self.sector_stocks.get(sector, {})
            
            # Get stocks from preferred market, fallback to US if India not available
            sector_stocks = sector_data.get(market_preference, [])
            if not sector_stocks and sector_data.get("us"):
                sector_stocks = sector_data.get("us")
            
            # Filter out stocks user already owns
            available_stocks = [s for s in sector_stocks if s not in current_symbols]
            
            # Get current prices for available stocks
            if available_stocks:
                stock_prices = await stock_provider.get_multiple_stock_prices(available_stocks[:5])
                
                for symbol, price_data in stock_prices.items():
                    if price_data and price_data.get('price', 0) > 0:
                        recommendation = {
                            "symbol": symbol,
                            "name": price_data.get('name', f"{symbol} Inc."),
                            "current_price": price_data.get('price', 0),
                            "change_percent": price_data.get('changePercent', 0),
                            "currency": price_data.get('currency', 'USD'),
                            "sector": sector,
                            "reason": self._get_recommendation_reason(symbol, sector, risk_profile),
                            "confidence": self._calculate_confidence(symbol, sector, risk_profile),
                            "risk_level": self._get_stock_risk_level(symbol),
                            "recommended_action": "BUY" if price_data.get('changePercent', 0) > -2 else "WATCH"
                        }
                        recommendations.append(recommendation)
        
        # Sort by confidence and limit results
        recommendations.sort(key=lambda x: x['confidence'], reverse=True)
        return recommendations[:6]  # Top 6 recommendations
    
    def _get_recommendation_reason(self, symbol: str, sector: str, risk_profile: str) -> str:
        """Get reason for recommending a stock"""
        reasons = {
            # US stocks
            "AAPL": "Strong fundamentals, consistent growth, and reliable dividend",
            "MSFT": "Cloud leadership, strong cash flow, and diversified business",
            "GOOGL": "Search dominance, cloud growth, and AI investments",
            "JPM": "Leading bank with strong balance sheet and dividend",
            "JNJ": "Healthcare leader with stable dividend and defensive characteristics",
            "PG": "Consumer staples leader with consistent dividend growth",
            # Indian stocks
            "TCS": "India's largest IT services company, consistent growth and dividends",
            "RELIANCE": "Diversified conglomerate with strong presence in energy and retail",
            "HDFCBANK": "India's leading private bank, strong fundamentals and growth",
            "INFY": "Global IT leader with strong earnings and dividend history",
            "ICICIBANK": "Leading private sector bank with consistent performance",
            "SBIN": "India's largest bank, wide network and strong balance sheet",
            "BHARTIARTL": "Telecom leader with improving profitability and growth",
            "ONGC": "State-owned oil major with stable dividends and resource base",
            "ITC": "Diversified FMCG with strong cash flows and dividend yield",
            "WIPRO": "Global IT leader with diversified portfolio and strong fundamentals",
            "HCLTECH": "Mid-tier IT company with focus on engineering and R&D",
            "TECHM": "IT services with strong digital capabilities",
            "SUNPHARMA": "World's 4th largest pharma company, strong US generics presence",
            "DRREDDY": "Global pharma leader with strong R&D and branded generics",
            "CIPLA": "Leading pharma company with strong domestic and international presence",
            "LUPIN": "Major generic pharma player with strong US market presence",
            "MARUTI": "India's largest car manufacturer with dominant market share",
            "TATAMOTORS": "Leading auto manufacturer with strong commercial vehicle presence",
            "ADANIENT": "Diversified conglomerate with presence across multiple sectors",
            "HINDUNILVR": "Leading FMCG company with strong brand portfolio",
            "DMART": "Hypermarket chain with strong growth and profitability"
        }
        
        return reasons.get(symbol, f"Strong fundamentals in {sector} sector, suitable for {risk_profile} risk profile")
    
    def _calculate_confidence(self, symbol: str, sector: str, risk_profile: str) -> float:
        """Calculate confidence score for recommendation (0-1)"""
        # Base confidence on sector alignment with risk profile
        sector_scores = {
            "conservative": {"utilities": 0.9, "consumer_staples": 0.8, "healthcare": 0.7, "finance": 0.6},
            "moderate": {"technology": 0.8, "finance": 0.7, "healthcare": 0.6, "consumer_discretionary": 0.5},
            "aggressive": {"technology": 0.9, "biotech": 0.8, "energy": 0.7, "materials": 0.6}
        }
        
        base_score = sector_scores.get(risk_profile, {}).get(sector, 0.5)
        
        # Adjust for specific stocks
        stock_adjustments = {
            "AAPL": 0.1, "MSFT": 0.1, "GOOGL": 0.1, "JPM": 0.1,
            "JNJ": 0.1, "PG": 0.1
        }
        
        return min(base_score + stock_adjustments.get(symbol, 0), 1.0)
    
    def _get_stock_risk_level(self, symbol: str) -> str:
        """Get risk level for a stock"""
        high_risk = ["TSLA", "NVDA", "META", "NFLX", "AMZN"]
        medium_risk = ["AAPL", "GOOGL", "MSFT", "ADBE"]
        
        if symbol in high_risk:
            return "high"
        elif symbol in medium_risk:
            return "medium"
        else:
            return "low"
    
    async def _get_trending_stocks(self) -> List[Dict[str, Any]]:
        """Get currently trending stocks (US and Indian)"""
        trending_symbols = [
            # US
            "AAPL", "MSFT", "GOOGL", "TSLA", "NVDA", "META",
            # Indian
            "TCS", "RELIANCE", "HDFCBANK", "INFY", "ICICIBANK",
            "BHARTIARTL", "ITC", "SBIN", "ADANIENT", "TITAN"
        ]
        trending_data = await stock_provider.get_multiple_stock_prices(trending_symbols)
        
        trending = []
        for symbol, data in trending_data.items():
            if data and data.get('price', 0) > 0:
                trending.append({
                    "symbol": symbol,
                    "name": data.get('name', f"{symbol} Inc."),
                    "price": data.get('price', 0),
                    "change_percent": data.get('changePercent', 0),
                    "volume": data.get('volume', 0)
                })
        
        # Sort by change percentage
        trending.sort(key=lambda x: x['change_percent'], reverse=True)
        return trending[:5]
    
    async def _get_sector_performance(self) -> Dict[str, Any]:
        """Get sector performance analysis"""
        # This would typically use real sector ETF data
        # For now, return mock sector performance
        return {
            "technology": {"performance": 12.5, "trend": "up"},
            "finance": {"performance": 8.2, "trend": "up"},
            "healthcare": {"performance": 5.1, "trend": "up"},
            "consumer_staples": {"performance": 3.8, "trend": "up"},
            "utilities": {"performance": 2.1, "trend": "up"},
            "energy": {"performance": -1.2, "trend": "down"}
        }
    
    def _get_fallback_recommendations(self, user_role: str) -> Dict[str, Any]:
        """Get fallback recommendations when API fails"""
        return {
            "user_id": "unknown",
            "risk_profile": "moderate",
            "recommendations": [
                {
                    "symbol": "AAPL",
                    "name": "Apple Inc.",
                    "current_price": 175.43,
                    "change_percent": 1.24,
                    "sector": "technology",
                    "reason": "Strong fundamentals and consistent growth",
                    "confidence": 0.8,
                    "risk_level": "medium",
                    "recommended_action": "BUY"
                }
            ],
            "trending_stocks": [],
            "sector_analysis": {},
            "portfolio_analysis": {},
            "generated_at": datetime.now().isoformat()
        }

# Initialize recommendation engine
recommendation_engine = StockRecommendationEngine()

