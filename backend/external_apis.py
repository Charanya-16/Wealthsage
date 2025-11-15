"""
External APIs integration for WealthSage
Handles stock market data, currency rates, and other external services
Supports both Indian (NSE/BSE) and US markets
"""

import os
import asyncio
import aiohttp
import yfinance as yf
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import logging
from dotenv import load_dotenv
import json

load_dotenv()

logger = logging.getLogger(__name__)

class StockDataProvider:
    """Unified stock data provider supporting multiple APIs"""
    
    def __init__(self):
        self.alpha_vantage_key = os.getenv("ALPHA_VANTAGE_API_KEY")
        self.cache_duration = 30 * 60  # 30 minutes (increased cache time)
        self.price_cache = {}
        self.last_cache_update = {}
        self.request_delay = 2  # 2 seconds delay between requests
        self.last_request_time = 0
        
    async def get_stock_price(self, symbol: str) -> Dict[str, Any]:
        """Get current stock price with caching - supports both US and Indian markets"""
        symbol = symbol.upper()
        current_time = datetime.now()
        
        # Check if it's an Indian stock (has .NS or .BO suffix, or known Indian symbols)
        is_indian = self._is_indian_stock(symbol)
        
        # Check cache first
        if (symbol in self.price_cache and 
            symbol in self.last_cache_update and
            (current_time - self.last_cache_update[symbol]).seconds < self.cache_duration):
            return self.price_cache[symbol]
        
        # Try Indian market data first if applicable
        if is_indian:
            try:
                price_data = await self._get_indian_stock_data(symbol)
                if price_data:
                    self._cache_price_data(symbol, price_data)
                    return price_data
            except Exception as e:
                logger.warning(f"Indian stock API failed for {symbol}: {e}")
        
        # Try Yahoo Finance (works for both US and many Indian stocks)
        try:
            # Add .NS suffix for NSE stocks if not present
            yahoo_symbol = symbol if not is_indian else symbol.replace('.NS', '').replace('.BO', '') + '.NS'
            price_data = await self._get_yahoo_finance_data(yahoo_symbol)
            if price_data:
                self._cache_price_data(symbol, price_data)
                return price_data
        except Exception as e:
            logger.warning(f"Yahoo Finance failed for {symbol}: {e}")
        
        # Fallback to Alpha Vantage if available (US stocks only)
        if self.alpha_vantage_key and not is_indian:
            try:
                price_data = await self._get_alpha_vantage_data(symbol)
                if price_data:
                    self._cache_price_data(symbol, price_data)
                    return price_data
            except Exception as e:
                logger.warning(f"Alpha Vantage failed for {symbol}: {e}")
        
        # No data available - return error instead of mock data
        logger.error(f"All APIs failed for {symbol}, no data available")
        raise ValueError(f"No price data found for {symbol}. The symbol may be delisted or incorrect.")
    
    async def _get_yahoo_finance_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get stock data from Yahoo Finance with rate limiting"""
        try:
            # Add delay to prevent rate limiting
            current_time = asyncio.get_event_loop().time()
            time_since_last_request = current_time - self.last_request_time
            if time_since_last_request < self.request_delay:
                await asyncio.sleep(self.request_delay - time_since_last_request)
            
            self.last_request_time = asyncio.get_event_loop().time()
            
            logger.info(f"Fetching real-time data for {symbol} from Yahoo Finance")
            
            # Use yfinance
            ticker = yf.Ticker(symbol)
            info = ticker.info
            history = ticker.history(period="2d")
            
            logger.info(f"Yahoo Finance response for {symbol}: info={bool(info)}, history={not history.empty}")
            
            if not info or history.empty:
                logger.warning(f"No data returned for {symbol}")
                return None
            
            # Try to get current price from multiple sources
            current_price = (
                info.get('currentPrice') or 
                info.get('regularMarketPrice') or 
                info.get('previousClose') or 
                (history.iloc[-1]['Close'] if not history.empty else 0)
            )
            
            previous_close = (
                info.get('previousClose') or 
                (history.iloc[-2]['Close'] if len(history) > 1 else current_price) or
                current_price
            )
            
            if current_price == 0:
                logger.warning(f"No valid price found for {symbol}")
                return None
            
            if previous_close == 0:
                previous_close = current_price
            
            change = current_price - previous_close
            change_percent = (change / previous_close) * 100 if previous_close > 0 else 0
            
            result = {
                "symbol": symbol.replace('.NS', '').replace('.BO', ''),
                "name": info.get('longName', info.get('shortName', f"{symbol} Ltd.")),
                "price": round(current_price, 2),
                "change": round(change, 2),
                "changePercent": round(change_percent, 2),
                "volume": info.get('volume', history.iloc[-1]['Volume'] if not history.empty else 0),
                "currency": info.get('currency', 'USD'),
                "lastUpdated": datetime.now().isoformat(),
                "source": "yahoo_finance"
            }
            
            logger.info(f"Successfully fetched real data for {symbol}: {result['price']}")
            return result
        except Exception as e:
            logger.error(f"Yahoo Finance error for {symbol}: {e}")
            return None
    
    async def _get_alpha_vantage_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get stock data from Alpha Vantage"""
        try:
            url = f"https://www.alphavantage.co/query"
            params = {
                "function": "GLOBAL_QUOTE",
                "symbol": symbol,
                "apikey": self.alpha_vantage_key
            }
            
            async with aiohttp.ClientSession() as session:
                async with session.get(url, params=params) as response:
                    if response.status != 200:
                        return None
                    
                    data = await response.json()
                    quote = data.get("Global Quote", {})
                    
                    if not quote:
                        return None
                    
                    price = float(quote.get("05. price", 0))
                    change = float(quote.get("09. change", 0))
                    change_percent = float(quote.get("10. change percent", "0%").replace("%", ""))
                    volume = int(quote.get("06. volume", 0))
                    
                    return {
                        "symbol": symbol,
                        "name": f"{symbol} Corporation",
                        "price": round(price, 2),
                        "change": round(change, 2),
                        "changePercent": round(change_percent, 2),
                        "volume": volume,
                        "currency": "USD",
                        "lastUpdated": datetime.now().isoformat(),
                        "source": "alpha_vantage"
                    }
        except Exception as e:
            logger.error(f"Alpha Vantage error for {symbol}: {e}")
            return None
    
    def _is_indian_stock(self, symbol: str) -> bool:
        """Check if stock is an Indian stock (NSE or BSE)"""
        # Remove .NS or .BO suffix for checking
        clean_symbol = symbol.replace('.NS', '').replace('.BO', '').replace('.NSE', '')
        
        # Known Indian stock symbols (popular ones)
        indian_symbols = [
            'RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'BHARTIARTL',
            'SBIN', 'LICI', 'ITC', 'HDFC', 'AXISBANK', 'BAJFINANCE',
            'ONGC', 'WIPRO', 'ASIANPAINT', 'NTPC', 'TITAN', 'ADANIENT',
            'HCLTECH', 'MARUTI', 'ULTRACEMCO', 'BAJAJFINSV', 'HINDUNILVR',
            'LT', 'SBILIFE', 'NESTLEIND', 'POWERGRID', 'TATAMOTORS',
            'JSWSTEEL', 'ADANIPORTS', 'IOC', 'COALINDIA', 'HINDALCO',
            'CDSL', 'KOTAKBANK', 'NESTLEIND', 'BRITANNIA', 'DABUR',
            'GODREJCP', 'TATACONSUM', 'TECHM', 'TATASTEEL', 'VEDL', 'GRASIM',
            'ULTRATECH', 'INDUSINDBK', 'PNB', 'BANDHANBNK', 'IDFCFIRSTB',
            'LTIM', 'COFORGE', 'PERSISTENT', 'ZENSAR', 'SUNPHARMA', 'DRREDDY',
            'CIPLA', 'LUPIN', 'TORNTPHARM', 'DIVISLAB', 'BIOCON', 'MARICO',
            'COLPAL', 'JUBLFOOD', 'UBL', 'IDEA', 'RCOM', 'TATAPOWER',
            'PETRONET', 'JSWSTEEL', 'NALCO', 'ACC', 'SHREECEM', 'AMBUJACEM',
            'ZEEL', 'SUNTV', 'NETWORK18', 'SIEMENS', 'ABB', 'BHEL',
            'DMART', 'TRENT', 'SHOPPERSSTOP', 'INDIGO', 'SPICEJET', 'DLF',
            'GODREJPROP', 'ICICIPRULI', 'UPL', 'SRF', 'RAYMOND', 'WELSPUN'
        ]
        
        return clean_symbol in indian_symbols or '.NS' in symbol or '.BO' in symbol
    
    async def _get_indian_stock_data(self, symbol: str) -> Optional[Dict[str, Any]]:
        """Get Indian stock data using Yahoo Finance with .NS suffix"""
        try:
            # Clean symbol and add .NS suffix
            clean_symbol = symbol.replace('.NS', '').replace('.BO', '')
            yahoo_symbol = f"{clean_symbol}.NS"
            
            logger.info(f"Fetching Indian stock data for {symbol} -> {yahoo_symbol}")
            
            # Add delay to prevent rate limiting
            current_time = asyncio.get_event_loop().time()
            time_since_last_request = current_time - self.last_request_time
            if time_since_last_request < self.request_delay:
                await asyncio.sleep(self.request_delay - time_since_last_request)
            
            self.last_request_time = asyncio.get_event_loop().time()
            
            # Use yfinance
            ticker = yf.Ticker(yahoo_symbol)
            info = ticker.info
            history = ticker.history(period="2d")
            
            logger.info(f"Indian stock data for {symbol}: info={bool(info)}, history={not history.empty}")
            
            if not info or history.empty:
                logger.warning(f"No data returned for Indian stock {symbol}")
                return None
            
            # Try multiple sources for current price
            current_price = (
                info.get('currentPrice') or 
                info.get('regularMarketPrice') or 
                info.get('previousClose') or 
                (history.iloc[-1]['Close'] if not history.empty else 0)
            )
            
            previous_close = (
                info.get('previousClose') or 
                (history.iloc[-2]['Close'] if len(history) > 1 else current_price) or
                current_price
            )
            
            if current_price == 0:
                logger.warning(f"No valid price found for Indian stock {symbol}")
                return None
            
            if previous_close == 0:
                previous_close = current_price
            
            change = current_price - previous_close
            change_percent = (change / previous_close) * 100 if previous_close > 0 else 0
            
            # Get company name
            company_name = info.get('longName', info.get('shortName', f"{clean_symbol} Ltd."))
            
            result = {
                "symbol": clean_symbol,
                "name": company_name,
                "price": round(current_price, 2),
                "change": round(change, 2),
                "changePercent": round(change_percent, 2),
                "volume": info.get('volume', history.iloc[-1]['Volume'] if not history.empty else 0),
                "currency": "INR",
                "lastUpdated": datetime.now().isoformat(),
                "source": "yahoo_finance_india"
            }
            
            logger.info(f"Successfully fetched real Indian stock data for {symbol}: {result['price']}")
            return result
        except Exception as e:
            logger.error(f"Indian stock data error for {symbol}: {e}")
            return None
    
    def _get_mock_data(self, symbol: str, is_indian: bool = False) -> Dict[str, Any]:
        """Fallback mock data when APIs fail - supports both US and Indian stocks"""
        import random
        
        # Consistent mock data for US symbols
        mock_prices_us = {
            "AAPL": {"price": 175.43, "change": 2.15, "changePercent": 1.24},
            "GOOGL": {"price": 142.56, "change": -1.23, "changePercent": -0.86},
            "MSFT": {"price": 378.85, "change": 3.42, "changePercent": 0.91},
            "TSLA": {"price": 248.50, "change": -5.67, "changePercent": -2.23},
            "AMZN": {"price": 155.23, "change": 1.89, "changePercent": 1.23},
            "META": {"price": 485.67, "change": 8.45, "changePercent": 1.77},
            "NVDA": {"price": 875.28, "change": 12.34, "changePercent": 1.43},
            "NFLX": {"price": 612.45, "change": -3.21, "changePercent": -0.52}
        }
        
        # Indian stock mock data
        mock_prices_inr = {
            "RELIANCE": {"price": 2456.75, "change": 12.50, "changePercent": 0.51},
            "TCS": {"price": 3421.90, "change": -15.30, "changePercent": -0.45},
            "HDFCBANK": {"price": 1653.40, "change": 8.75, "changePercent": 0.53},
            "INFY": {"price": 1456.85, "change": -5.20, "changePercent": -0.36},
            "ICICIBANK": {"price": 985.60, "change": 12.40, "changePercent": 1.28},
            "BHARTIARTL": {"price": 892.50, "change": -8.30, "changePercent": -0.92},
            "SBIN": {"price": 567.80, "change": 3.45, "changePercent": 0.61},
            "ITC": {"price": 432.95, "change": -2.15, "changePercent": -0.49},
            "ONGC": {"price": 234.60, "change": 5.80, "changePercent": 2.54},
            "WIPRO": {"price": 478.25, "change": -3.75, "changePercent": -0.78},
            "AXISBANK": {"price": 987.80, "change": 6.20, "changePercent": 0.63},
            "BAJFINANCE": {"price": 6543.25, "change": 45.60, "changePercent": 0.70},
            "CDSL": {"price": 345.80, "change": 3.20, "changePercent": 0.93},
            "KOTAKBANK": {"price": 1567.40, "change": -8.50, "changePercent": -0.54},
            "LICI": {"price": 678.90, "change": 5.40, "changePercent": 0.80},
            "TECHM": {"price": 1234.50, "change": 15.30, "changePercent": 1.25},
            "LT": {"price": 2345.60, "change": -12.30, "changePercent": -0.52},
            "COALINDIA": {"price": 198.75, "change": 2.45, "changePercent": 1.25},
            "GAIL": {"price": 145.60, "change": -1.20, "changePercent": -0.82},
            "IOC": {"price": 112.80, "change": 1.85, "changePercent": 1.67},
            "GRASIM": {"price": 1234.50, "change": 15.75, "changePercent": 1.29},
            "ULTRATECH": {"price": 8765.40, "change": 45.60, "changePercent": 0.52},
            "INDUSINDBK": {"price": 1234.80, "change": 8.40, "changePercent": 0.68},
            # Pharmaceuticals
            "SUNPHARMA": {"price": 1234.50, "change": 8.25, "changePercent": 0.67},
            "DRREDDY": {"price": 5678.90, "change": -12.30, "changePercent": -0.22},
            "CIPLA": {"price": 1345.80, "change": 15.40, "changePercent": 1.16},
            "LUPIN": {"price": 1023.50, "change": -5.75, "changePercent": -0.56},
            "DIVISLAB": {"price": 3456.80, "change": 25.90, "changePercent": 0.75},
            "BIOCON": {"price": 278.90, "change": 2.45, "changePercent": 0.88},
            # Cement
            "ACC": {"price": 1890.50, "change": 12.30, "changePercent": 0.65},
            "SHREECEM": {"price": 22345.60, "change": -145.30, "changePercent": -0.65},
            "AMBUJACEM": {"price": 456.80, "change": 3.20, "changePercent": 0.70},
            # Retail & E-commerce
            "DMART": {"price": 3789.50, "change": 45.60, "changePercent": 1.22},
            "TRENT": {"price": 2345.80, "change": 18.90, "changePercent": 0.81},
            # Aviation
            "INDIGO": {"price": 2456.30, "change": -35.80, "changePercent": -1.44},
            # Real Estate
            "DLF": {"price": 456.80, "change": 8.50, "changePercent": 1.90},
            "GODREJPROP": {"price": 1456.90, "change": 12.40, "changePercent": 0.86}
        }
        
        clean_symbol = symbol.replace('.NS', '').replace('.BO', '')
        
        if is_indian and clean_symbol in mock_prices_inr:
            data = mock_prices_inr[clean_symbol]
            currency = "INR"
            name = f"{clean_symbol} Ltd."
        elif not is_indian and symbol in mock_prices_us:
            data = mock_prices_us[symbol]
            currency = "USD"
            name = f"{symbol} Inc."
        else:
            # Generate random data
            base_price = random.uniform(10, 5000) if is_indian else random.uniform(10, 500)
            change = random.uniform(-20, 20) if is_indian else random.uniform(-10, 10)
            change_percent = (change / base_price) * 100
            data = {
                "price": round(base_price, 2),
                "change": round(change, 2),
                "changePercent": round(change_percent, 2)
            }
            currency = "INR" if is_indian else "USD"
            name = f"{clean_symbol} Ltd." if is_indian else f"{symbol} Inc."
        
        return {
            "symbol": clean_symbol,
            "name": name,
            "price": data["price"],
            "change": data["change"],
            "changePercent": data["changePercent"],
            "volume": random.randint(1000000, 50000000) if is_indian else random.randint(100000, 5000000),
            "currency": currency,
            "lastUpdated": datetime.now().isoformat(),
            "source": "mock_data"
        }
    
    def _cache_price_data(self, symbol: str, data: Dict[str, Any]):
        """Cache price data"""
        self.price_cache[symbol] = data
        self.last_cache_update[symbol] = datetime.now()
    
    async def get_multiple_stock_prices(self, symbols: List[str]) -> Dict[str, Dict[str, Any]]:
        """Get prices for multiple stocks concurrently"""
        tasks = [self.get_stock_price(symbol) for symbol in symbols]
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        return {
            symbol: result if not isinstance(result, Exception) else self._get_mock_data(symbol)
            for symbol, result in zip(symbols, results)
        }
    
    async def get_stock_quote(self, symbol: str) -> Dict[str, Any]:
        """Get detailed stock quote"""
        return await self.get_stock_price(symbol)
    
    async def search_stocks(self, query: str) -> List[Dict[str, Any]]:
        """Search for stocks by name or symbol - supports both US and Indian markets"""
        query_lower = query.lower().strip()
        
        # Clean the query - remove spaces and convert to uppercase for symbol lookup
        clean_query = query.upper().replace(' ', '')
        
        results = []
        
        # Only try to fetch price if query looks like a symbol (no spaces, reasonable length)
        if len(query.split()) == 1 and 1 <= len(clean_query) <= 12:
            try:
                symbol_data = await self.get_stock_price(clean_query)
                if symbol_data and symbol_data.get('price', 0) > 0:
                    results.append({
                        "symbol": clean_query,
                        "name": symbol_data.get('name', f"{clean_query} Ltd."),
                        "exchange": "NSE" if self._is_indian_stock(clean_query) else "NASDAQ",
                        "market": "India" if self._is_indian_stock(clean_query) else "US",
                        "price": symbol_data.get('price', 0),
                        "change": symbol_data.get('change', 0),
                        "changePercent": symbol_data.get('changePercent', 0),
                        "currency": symbol_data.get('currency', 'USD' if not self._is_indian_stock(clean_query) else 'INR')
                    })
            except Exception as e:
                logger.warning(f"Could not fetch price for {clean_query}: {e}")
        
        # Combined list of popular US and Indian stocks for filtering
        all_stocks = [
            # US stocks
            {"symbol": "AAPL", "name": "Apple Inc.", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "GOOGL", "name": "Alphabet Inc.", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "MSFT", "name": "Microsoft Corporation", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "TSLA", "name": "Tesla Inc.", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "AMZN", "name": "Amazon.com Inc.", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "META", "name": "Meta Platforms Inc.", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "NVDA", "name": "NVIDIA Corporation", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "NFLX", "name": "Netflix Inc.", "exchange": "NASDAQ", "market": "US"},
            {"symbol": "JPM", "name": "JPMorgan Chase & Co.", "exchange": "NYSE", "market": "US"},
            {"symbol": "JNJ", "name": "Johnson & Johnson", "exchange": "NYSE", "market": "US"},
            {"symbol": "V", "name": "Visa Inc.", "exchange": "NYSE", "market": "US"},
            {"symbol": "PG", "name": "Procter & Gamble Co.", "exchange": "NYSE", "market": "US"},
            # Indian stocks
            {"symbol": "TCS", "name": "Tata Consultancy Services Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "RELIANCE", "name": "Reliance Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HDFCBANK", "name": "HDFC Bank Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "INFY", "name": "Infosys Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ICICIBANK", "name": "ICICI Bank Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "BHARTIARTL", "name": "Bharti Airtel Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "SBIN", "name": "State Bank of India", "exchange": "NSE", "market": "India"},
            {"symbol": "ITC", "name": "ITC Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ONGC", "name": "Oil and Natural Gas Corporation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "WIPRO", "name": "Wipro Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "AXISBANK", "name": "Axis Bank Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "BAJFINANCE", "name": "Bajaj Finance Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TITAN", "name": "Titan Company Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "MARUTI", "name": "Maruti Suzuki India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TATAMOTORS", "name": "Tata Motors Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ASIANPAINT", "name": "Asian Paints Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HCLTECH", "name": "HCL Technologies Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ULTRACEMCO", "name": "UltraTech Cement Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HINDUNILVR", "name": "Hindustan Unilever Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "M&M", "name": "Mahindra & Mahindra Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "CDSL", "name": "CDSL Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "KOTAKBANK", "name": "Kotak Mahindra Bank Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ADANIENT", "name": "Adani Enterprises Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ADANIPORTS", "name": "Adani Ports & Special Economic Zone Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ADANIGREEN", "name": "Adani Green Energy Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ADANIPOWER", "name": "Adani Power Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "LICI", "name": "Life Insurance Corporation of India", "exchange": "NSE", "market": "India"},
            {"symbol": "SBILIFE", "name": "SBI Life Insurance Company Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "NESTLEIND", "name": "Nestle India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "BRITANNIA", "name": "Britannia Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "DABUR", "name": "Dabur India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "GODREJCP", "name": "Godrej Consumer Products Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TATACONSUM", "name": "Tata Consumer Products Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TECHM", "name": "Tech Mahindra Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "LT", "name": "Larsen & Toubro Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "COALINDIA", "name": "Coal India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "GAIL", "name": "GAIL (India) Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "IOC", "name": "Indian Oil Corporation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HPCL", "name": "Hindustan Petroleum Corporation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "BPCL", "name": "Bharat Petroleum Corporation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HDFCLIFE", "name": "HDFC Life Insurance Company Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "JINDALSTEEL", "name": "Jindal Steel & Power Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "JSWSTEEL", "name": "JSW Steel Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TATASTEEL", "name": "Tata Steel Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HINDALCO", "name": "Hindalco Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "VEDL", "name": "Vedanta Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "GRASIM", "name": "Grasim Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ULTRATECH", "name": "UltraTech Cement Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "IOC", "name": "Indian Oil Corporation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "INDUSINDBK", "name": "IndusInd Bank Ltd.", "exchange": "NSE", "market": "India"},
            
            # Banking Sector
            {"symbol": "HDFC", "name": "Housing Development Finance Corporation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "PNB", "name": "Punjab National Bank", "exchange": "NSE", "market": "India"},
            {"symbol": "BANDHANBNK", "name": "Bandhan Bank Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "IDFCFIRSTB", "name": "IDFC First Bank Ltd.", "exchange": "NSE", "market": "India"},
            
            # IT Sector
            {"symbol": "LTIM", "name": "LTI Mindtree Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "COFORGE", "name": "Coforge Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "PERSISTENT", "name": "Persistent Systems Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ZENSAR", "name": "Zensar Technologies Ltd.", "exchange": "NSE", "market": "India"},
            
            # Pharmaceuticals
            {"symbol": "SUNPHARMA", "name": "Sun Pharmaceutical Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "DRREDDY", "name": "Dr. Reddy's Laboratories Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "CIPLA", "name": "Cipla Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "LUPIN", "name": "Lupin Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TORNTPHARM", "name": "Torrent Pharmaceuticals Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "DIVISLAB", "name": "Divi's Laboratories Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "BIOCON", "name": "Biocon Ltd.", "exchange": "NSE", "market": "India"},
            
            # FMCG
            {"symbol": "MARICO", "name": "Marico Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "COLPAL", "name": "Colgate Palmolive India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "JUBLFOOD", "name": "Jubilant FoodWorks Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "UBL", "name": "United Breweries Ltd.", "exchange": "NSE", "market": "India"},
            
            # Telecommunications
            {"symbol": "IDEA", "name": "Vodafone Idea Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "RCOM", "name": "Reliance Communications Ltd.", "exchange": "NSE", "market": "India"},
            
            # Power & Energy
            {"symbol": "TATAPOWER", "name": "Tata Power Company Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "NTPC", "name": "NTPC Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "POWERGRID", "name": "Power Grid Corporation of India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "RELIANCE", "name": "Reliance Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "PETRONET", "name": "Petronet LNG Ltd.", "exchange": "NSE", "market": "India"},
            
            # Steel & Metals
            {"symbol": "JSWSTEEL", "name": "JSW Steel Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TATASTEEL", "name": "Tata Steel Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "HINDALCO", "name": "Hindalco Industries Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "VEDL", "name": "Vedanta Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "NALCO", "name": "National Aluminium Company Ltd.", "exchange": "NSE", "market": "India"},
            
            # Cement
            {"symbol": "ULTRACEMCO", "name": "UltraTech Cement Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ACC", "name": "ACC Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "SHREECEM", "name": "Shree Cement Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "AMBUJACEM", "name": "Ambuja Cements Ltd.", "exchange": "NSE", "market": "India"},
            
            # Media & Entertainment
            {"symbol": "ZEEL", "name": "Zee Entertainment Enterprises Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "SUNTV", "name": "Sun TV Network Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "NETWORK18", "name": "Network18 Media & Investments Ltd.", "exchange": "NSE", "market": "India"},
            
            # Manufacturing & Engineering
            {"symbol": "SIEMENS", "name": "Siemens Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ABB", "name": "ABB India Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "BHEL", "name": "Bharat Heavy Electricals Ltd.", "exchange": "NSE", "market": "India"},
            
            # Retail
            {"symbol": "DMART", "name": "Avenue Supermarts Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "TRENT", "name": "Trent Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "SHOPPERSSTOP", "name": "Shoppers Stop Ltd.", "exchange": "NSE", "market": "India"},
            
            # Aviation
            {"symbol": "INDIGO", "name": "Interglobe Aviation Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "SPICEJET", "name": "SpiceJet Ltd.", "exchange": "NSE", "market": "India"},
            
            # Real Estate
            {"symbol": "DLF", "name": "DLF Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "GODREJPROP", "name": "Godrej Properties Ltd.", "exchange": "NSE", "market": "India"},
            
            # Insurance
            {"symbol": "HDFCLIFE", "name": "HDFC Life Insurance Company Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "ICICIPRULI", "name": "ICICI Prudential Life Insurance Company Ltd.", "exchange": "NSE", "market": "India"},
            
            # Chemicals
            {"symbol": "UPL", "name": "UPL Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "SRF", "name": "SRF Ltd.", "exchange": "NSE", "market": "India"},
            
            # Textiles
            {"symbol": "RAYMOND", "name": "Raymond Ltd.", "exchange": "NSE", "market": "India"},
            {"symbol": "WELSPUN", "name": "Welspun India Ltd.", "exchange": "NSE", "market": "India"}
        ]
        
        # Filter results based on query from predefined list
        filtered = [
            stock for stock in all_stocks
            if query_lower in stock["symbol"].lower() or query_lower in stock["name"].lower()
        ]
        
        # If we already have a result from direct lookup, don't add duplicates
        found_symbols = {r["symbol"] for r in results}
        
        # Try to get real prices for the filtered results
        for stock in filtered[:9]:  # Limit to top 9 to leave room for direct lookup
            if stock["symbol"] in found_symbols:
                continue  # Skip duplicates
            try:
                price_data = await self.get_stock_price(stock["symbol"])
                if price_data and price_data.get('price', 0) > 0:
                    results.append({
                        "symbol": stock["symbol"],
                        "name": stock["name"],
                        "exchange": stock["exchange"],
                        "market": stock["market"],
                        "price": price_data.get('price', 0),
                        "change": price_data.get('change', 0),
                        "changePercent": price_data.get('changePercent', 0),
                        "currency": price_data.get('currency', 'USD' if stock["market"] == "US" else 'INR')
                    })
                    found_symbols.add(stock["symbol"])
            except Exception as e:
                logger.error(f"Error fetching price for {stock['symbol']}: {e}")
                # Only include stocks where we have real data
                # Skip stocks without valid price data
                pass
        
        # Return results only if we have valid data
        return results

class CurrencyProvider:
    """Currency exchange rate provider"""
    
    async def get_exchange_rate(self, from_currency: str, to_currency: str) -> Optional[float]:
        """Get exchange rate between two currencies"""
        if from_currency == to_currency:
            return 1.0
        
        # This would typically use a currency API like Fixer.io or CurrencyLayer
        # For now, return mock rates
        mock_rates = {
            ("USD", "EUR"): 0.85,
            ("USD", "GBP"): 0.73,
            ("USD", "INR"): 83.0,
            ("EUR", "USD"): 1.18,
            ("GBP", "USD"): 1.37,
            ("INR", "USD"): 0.012,
        }
        
        return mock_rates.get((from_currency, to_currency), 1.0)

# Initialize providers
stock_provider = StockDataProvider()
currency_provider = CurrencyProvider()

