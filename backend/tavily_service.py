import httpx
import os
import logging
from typing import List, Dict, Any, Optional
from datetime import datetime, timedelta
import json

logger = logging.getLogger(__name__)

class TavilyService:
    def __init__(self):
        self.api_key = os.getenv("TAVILY_API_KEY", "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")
        self.base_url = "https://api.tavily.com"
        self.cache = {}
        self.cache_duration = timedelta(hours=1)  # Cache for 1 hour
    
    async def search_opportunities(self, category: str, limit: int = 10) -> List[Dict[str, Any]]:
        """
        Search for opportunities using Tavily API based on category
        """
        try:
            # Check cache first
            cache_key = f"{category}_{limit}"
            if cache_key in self.cache:
                cached_data, timestamp = self.cache[cache_key]
                if datetime.now() - timestamp < self.cache_duration:
                    logger.info(f"Using cached data for {category}")
                    return cached_data
            
            # Build search query based on category
            search_query = self._build_search_query(category)
            
            # Make API request to Tavily
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(
                    f"{self.base_url}/search",
                    json={
                        "api_key": self.api_key,
                        "query": search_query,
                        "search_depth": "basic",
                        "include_answer": False,
                        "include_images": False,
                        "include_raw_content": False,
                        "max_results": limit,
                        "include_domains": self._get_relevant_domains(category),
                        "exclude_domains": ["facebook.com", "twitter.com", "instagram.com", "linkedin.com"]
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    opportunities = self._process_tavily_results(data, category)
                    
                    # Cache the results
                    self.cache[cache_key] = (opportunities, datetime.now())
                    
                    logger.info(f"Successfully fetched {len(opportunities)} opportunities for {category}")
                    return opportunities
                else:
                    logger.error(f"Tavily API error: {response.status_code} - {response.text}")
                    return self._get_fallback_opportunities(category)
                    
        except Exception as e:
            logger.error(f"Error fetching opportunities from Tavily: {e}")
            return self._get_fallback_opportunities(category)
    
    def _build_search_query(self, category: str) -> str:
        """Build search query based on category"""
        queries = {
            "Scholarships": "scholarships for students 2024 financial aid grants",
            "Hackathons": "coding hackathons 2024 programming competitions tech events",
            "Freelancing": "freelance jobs remote work opportunities 2024",
            "Events": "tech conferences networking events career fairs 2024"
        }
        return queries.get(category, f"{category} opportunities 2024")
    
    def _get_relevant_domains(self, category: str) -> List[str]:
        """Get relevant domains for each category"""
        domains = {
            "Scholarships": [
                "scholarships.com",
                "fastweb.com", 
                "collegeboard.org",
                "studentaid.gov",
                "university websites"
            ],
            "Hackathons": [
                "devpost.com",
                "hackerearth.com",
                "topcoder.com",
                "codeforces.com",
                "github.com"
            ],
            "Freelancing": [
                "upwork.com",
                "freelancer.com",
                "fiverr.com",
                "toptal.com",
                "guru.com"
            ],
            "Events": [
                "eventbrite.com",
                "meetup.com",
                "conference websites",
                "university event pages"
            ]
        }
        return domains.get(category, [])
    
    def _process_tavily_results(self, data: Dict[str, Any], category: str) -> List[Dict[str, Any]]:
        """Process Tavily API results into our opportunity format"""
        opportunities = []
        
        if "results" not in data:
            return opportunities
        
        for i, result in enumerate(data["results"][:10]):  # Limit to 10 results
            try:
                opportunity = {
                    "id": f"tavily_{category.lower()}_{i+1}",
                    "title": result.get("title", "Untitled Opportunity"),
                    "description": result.get("content", "")[:200] + "..." if len(result.get("content", "")) > 200 else result.get("content", ""),
                    "link": result.get("url", ""),
                    "source": self._extract_source(result.get("url", "")),
                    "deadline": self._estimate_deadline(category),
                    "type": category.lower(),
                    "amount": self._estimate_amount(category),
                    "relevance_score": result.get("score", 0.8),
                    "published_date": result.get("published_date", ""),
                    "raw_content": result.get("raw_content", "")[:500] if result.get("raw_content") else ""
                }
                opportunities.append(opportunity)
            except Exception as e:
                logger.error(f"Error processing result {i}: {e}")
                continue
        
        return opportunities
    
    def _extract_source(self, url: str) -> str:
        """Extract source name from URL"""
        try:
            from urllib.parse import urlparse
            domain = urlparse(url).netloc
            if domain:
                # Remove www. and common suffixes
                source = domain.replace("www.", "").split(".")[0]
                return source.title()
            return "Unknown Source"
        except:
            return "Unknown Source"
    
    def _estimate_deadline(self, category: str) -> str:
        """Estimate deadline based on category"""
        from datetime import datetime, timedelta
        
        base_date = datetime.now()
        deadlines = {
            "Scholarships": base_date + timedelta(days=60),  # 2 months
            "Hackathons": base_date + timedelta(days=30),    # 1 month
            "Freelancing": base_date + timedelta(days=14),   # 2 weeks
            "Events": base_date + timedelta(days=45)         # 1.5 months
        }
        
        deadline = deadlines.get(category, base_date + timedelta(days=30))
        return deadline.strftime("%Y-%m-%d")
    
    def _estimate_amount(self, category: str) -> str:
        """Estimate amount/reward based on category"""
        amounts = {
            "Scholarships": "₹2,000 - ₹5,000",
            "Hackathons": "₹1,000 - ₹10,000",
            "Freelancing": "₹500 - ₹3,000",
            "Events": "Free - ₹500"
        }
        return amounts.get(category, "Varies")
    
    def _get_fallback_opportunities(self, category: str) -> List[Dict[str, Any]]:
        """Fallback opportunities when Tavily API fails"""
        fallback_data = {
            "Scholarships": [
                {
                    "id": f"fallback_scholarship_{i+1}",
                    "title": f"Academic Excellence Scholarship {i+1}",
                    "description": "Merit-based scholarship for outstanding academic performance",
                    "link": "https://example.com/scholarship",
                    "source": "University",
                    "deadline": "2024-06-15",
                    "type": "scholarship",
                    "amount": "₹3,000",
                    "relevance_score": 0.85
                } for i in range(3)
            ],
            "Hackathons": [
                {
                    "id": f"fallback_hackathon_{i+1}",
                    "title": f"Tech Innovation Challenge {i+1}",
                    "description": "24-hour coding competition for innovative solutions",
                    "link": "https://example.com/hackathon",
                    "source": "Tech Company",
                    "deadline": "2024-05-20",
                    "type": "hackathon",
                    "amount": "₹5,000",
                    "relevance_score": 0.90
                } for i in range(3)
            ],
            "Freelancing": [
                {
                    "id": f"fallback_freelance_{i+1}",
                    "title": f"Remote Development Project {i+1}",
                    "description": "Part-time development work for growing startup",
                    "link": "https://example.com/freelance",
                    "source": "Startup",
                    "deadline": "2024-04-30",
                    "type": "freelance",
                    "amount": "₹2,000",
                    "relevance_score": 0.80
                } for i in range(3)
            ],
            "Events": [
                {
                    "id": f"fallback_event_{i+1}",
                    "title": f"Tech Networking Event {i+1}",
                    "description": "Connect with industry professionals and peers",
                    "link": "https://example.com/event",
                    "source": "Tech Community",
                    "deadline": "2024-05-10",
                    "type": "event",
                    "amount": "Free",
                    "relevance_score": 0.75
                } for i in range(3)
            ]
        }
        
        return fallback_data.get(category, [])

# Global instance
tavily_service = TavilyService()
