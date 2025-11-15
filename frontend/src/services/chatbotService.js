// Chatbot Service for AI financial advice
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

class ChatbotService {
  constructor() {
    this.conversationHistory = [];
    this.maxHistoryLength = 10; // Keep last 10 messages for context
  }

  // Get auth headers
  getAuthHeaders() {
    const sessionToken = localStorage.getItem('session_token');
    return {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` })
    };
  }

  // Get current user role
  getUserRole() {
    const userData = localStorage.getItem('user_data');
    if (userData) {
      try {
        const user = JSON.parse(userData);
        return user.role?.toLowerCase() || 'student';
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    return 'student';
  }

  // Send message to chatbot
  async sendMessage(message, userRole = null) {
    try {
      const role = userRole || this.getUserRole();
      
      // Add user message to history
      this.addToHistory({
        type: 'user',
        text: message,
        timestamp: new Date().toISOString()
      });

      const response = await fetch(`${API_BASE_URL}/api/chatbot`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          message,
          userRole: role,
          conversationHistory: this.getConversationHistory().slice(-10) // Send last 10 messages
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Add bot response to history
      this.addToHistory({
        type: 'bot',
        text: data.response,
        timestamp: new Date().toISOString()
      });

      return {
        response: data.response,
        suggestions: data.suggestions || [],
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error sending message to chatbot:', error);
      
      // Return fallback response
      const fallbackResponse = this.getFallbackResponse(message);
      this.addToHistory({
        type: 'bot',
        text: fallbackResponse,
        timestamp: new Date().toISOString()
      });

      return {
        response: fallbackResponse,
        suggestions: this.getDefaultSuggestions(),
        timestamp: new Date().toISOString(),
        isFallback: true
      };
    }
  }

  // Add message to conversation history
  addToHistory(message) {
    this.conversationHistory.push(message);
    
    // Keep only the last maxHistoryLength messages
    if (this.conversationHistory.length > this.maxHistoryLength) {
      this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryLength);
    }
  }

  // Get conversation history
  getConversationHistory() {
    return this.conversationHistory;
  }

  // Clear conversation history
  clearHistory() {
    this.conversationHistory = [];
  }

  // Get conversation history for API
  getConversationHistoryForAPI() {
    return this.conversationHistory.map(msg => ({
      type: msg.type,
      text: msg.text
    }));
  }

  // Get fallback response when API fails
  getFallbackResponse(message) {
    const messageLower = message.toLowerCase();
    
    if (messageLower.includes('budget') || messageLower.includes('expense')) {
      return "I'd be happy to help with budgeting! Try tracking your expenses daily and setting monthly budget limits for different categories. Would you like me to suggest some budgeting strategies?";
    }
    
    if (messageLower.includes('save') || messageLower.includes('saving')) {
      return "Great question about saving! I recommend the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings. Start with an emergency fund of 3-6 months of expenses. What's your current saving goal?";
    }
    
    if (messageLower.includes('invest') || messageLower.includes('investment')) {
      return "Investing is a great way to grow your wealth! Start with low-cost index funds and diversify your portfolio. Remember, investing involves risk, so only invest what you can afford to lose. What's your investment timeline?";
    }
    
    if (messageLower.includes('debt') || messageLower.includes('loan')) {
      return "Managing debt is crucial for financial health! Focus on high-interest debt first (debt avalanche method) or smallest debts first (debt snowball method). What type of debt are you dealing with?";
    }
    
    if (messageLower.includes('goal') || messageLower.includes('target')) {
      return "Setting financial goals is the first step to success! Make them SMART: Specific, Measurable, Achievable, Relevant, and Time-bound. What financial goal would you like to work towards?";
    }
    
    return "I'm here to help with your financial questions! I can assist with budgeting, saving, investing, debt management, and goal setting. What would you like to know more about?";
  }

  // Get default suggestions
  getDefaultSuggestions() {
    const userRole = this.getUserRole();
    
    const suggestionsByRole = {
      student: ["Budgeting Tips", "Scholarships", "Part-time Income", "Student Loans"],
      professional: ["Investment Strategy", "Tax Planning", "Retirement Planning", "Wealth Building"],
      homemaker: ["Family Budget", "Household Expenses", "Savings Plan", "Family Goals"],
      elderly: ["Retirement Income", "Healthcare Planning", "Estate Planning", "Conservative Investing"]
    };
    
    return suggestionsByRole[userRole] || ["Budgeting Tips", "Savings Strategies", "Investment Basics", "Goal Setting"];
  }

  // Get role-specific suggestions
  getRoleSpecificSuggestions(userRole) {
    const suggestions = {
      student: [
        "Track your spending with apps",
        "Look for student discounts",
        "Consider part-time work",
        "Apply for scholarships"
      ],
      professional: [
        "Maximize your 401(k) match",
        "Build an emergency fund",
        "Diversify your investments",
        "Consider tax-advantaged accounts"
      ],
      homemaker: [
        "Create a family budget",
        "Track household expenses",
        "Set up automatic savings",
        "Plan for children's education"
      ],
      elderly: [
        "Review retirement income",
        "Plan for healthcare costs",
        "Consider estate planning",
        "Maintain conservative investments"
      ]
    };
    
    return suggestions[userRole] || suggestions.student;
  }

  // Get quick responses for common questions
  getQuickResponses() {
    return {
      "How do I start budgeting?": "Start by tracking all your expenses for a month, then categorize them and set limits for each category.",
      "What's a good emergency fund?": "Aim for 3-6 months of living expenses in a high-yield savings account.",
      "How much should I save?": "Follow the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings and investments.",
      "When should I start investing?": "Start as soon as you have an emergency fund and are debt-free (except mortgage).",
      "How do I pay off debt faster?": "Use the debt avalanche method: pay minimums on all debts, then put extra money toward the highest interest rate debt."
    };
  }

  // Check if message is a quick response
  isQuickResponse(message) {
    const quickResponses = this.getQuickResponses();
    const messageLower = message.toLowerCase();
    
    for (const [question, response] of Object.entries(quickResponses)) {
      if (messageLower.includes(question.toLowerCase().split(' ')[0])) {
        return response;
      }
    }
    
    return null;
  }

  // Get conversation summary
  getConversationSummary() {
    if (this.conversationHistory.length === 0) {
      return "No conversation yet.";
    }
    
    const userMessages = this.conversationHistory.filter(msg => msg.type === 'user');
    const botMessages = this.conversationHistory.filter(msg => msg.type === 'bot');
    
    return {
      totalMessages: this.conversationHistory.length,
      userMessages: userMessages.length,
      botMessages: botMessages.length,
      lastMessage: this.conversationHistory[this.conversationHistory.length - 1],
      topics: this.extractTopics()
    };
  }

  // Extract topics from conversation
  extractTopics() {
    const topics = [];
    const keywords = {
      'budgeting': ['budget', 'expense', 'spending', 'money management'],
      'saving': ['save', 'savings', 'emergency fund', 'nest egg'],
      'investing': ['invest', 'investment', 'portfolio', 'stocks', 'bonds'],
      'debt': ['debt', 'loan', 'credit card', 'pay off'],
      'goals': ['goal', 'target', 'objective', 'plan']
    };
    
    const allText = this.conversationHistory
      .map(msg => msg.text.toLowerCase())
      .join(' ');
    
    for (const [topic, words] of Object.entries(keywords)) {
      if (words.some(word => allText.includes(word))) {
        topics.push(topic);
      }
    }
    
    return topics;
  }
}

// Export singleton instance
const chatbotService = new ChatbotService();
export default chatbotService;
