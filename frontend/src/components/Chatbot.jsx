import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, 
  Send, 
  X, 
  Bot, 
  User, 
  Loader2,
  Sparkles,
  DollarSign,
  Target,
  TrendingUp,
  CreditCard
} from 'lucide-react';
import { ThemedButton, ThemedCard, ThemedText } from './ThemeProvider';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import incomeAPI from '../services/incomeAPI';
import expensesAPI from '../services/expensesAPI';

const Chatbot = ({ className = '' }) => {
  const { currentUser, userProfile } = useAuth();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [financialContext, setFinancialContext] = useState(null);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch financial context (income and expenses)
  const fetchFinancialContext = async () => {
    if (!currentUser) return null;
    
    try {
      const userId = currentUser.id || currentUser.uid;
      if (!userId) return null;

      const [incomeData, expensesData] = await Promise.allSettled([
        incomeAPI.getIncomeEntries(),
        expensesAPI.getExpenses(userId)
      ]);

      const incomes = incomeData.status === 'fulfilled' ? incomeData.value : [];
      const expenses = expensesData.status === 'fulfilled' ? expensesData.value : [];

      // Calculate totals
      const totalIncome = incomes.reduce((sum, entry) => sum + (entry.amount || 0), 0);
      const totalExpenses = expenses.reduce((sum, entry) => sum + (entry.amount || 0), 0);

      // Extract unique income sources and expense categories
      const incomeSources = [...new Set(incomes.map(i => i.source_name || i.source).filter(Boolean))];
      const expenseCategories = [...new Set(expenses.map(e => e.category).filter(Boolean))];

      return {
        totalIncome,
        totalExpenses,
        incomeSources,
        expenseCategories
      };
    } catch (error) {
      console.error('Error fetching financial context:', error);
      return null;
    }
  };

  // OpenAI API integration
  const getOpenAIResponse = async (message, userRole = 'student', financialData = null) => {
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:8000'}/api/chatbot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          userRole: userRole,
          conversationHistory: messages.slice(-5), // Send last 5 messages for context
          financialContext: financialData
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get response from OpenAI');
      }

      const data = await response.json();
      return {
        text: data.response,
        suggestions: data.suggestions || ['Budgeting Tips', 'Savings Strategies', 'Investment Basics', 'Goal Setting']
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      // Fallback to basic response
      return {
        text: "I'm experiencing technical difficulties. Please try again later or contact support for immediate assistance.",
        suggestions: ['Try Again', 'Contact Support', 'Browse Help']
      };
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputMessage;
    setInputMessage('');
    setIsLoading(true);

    try {
      const userRole = userProfile?.role || 'student';
      const response = await getOpenAIResponse(currentMessage, userRole, financialContext);
      
      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: response.text,
        suggestions: response.suggestions,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage = {
        id: Date.now() + 1,
        type: 'bot',
        text: "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.",
        suggestions: ['Try Again', 'Contact Support'],
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
    inputRef.current?.focus();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chatbot opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Fetch financial context when chatbot opens
  useEffect(() => {
    if (isOpen && !financialContext && currentUser) {
      fetchFinancialContext().then(setFinancialContext);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentUser]);

  return (
    <>
      {/* Chatbot Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 w-16 h-16 wealth-gradient-primary rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-40 ${className}`}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          <X className="w-7 h-7 text-white" />
        ) : (
          <MessageCircle className="w-7 h-7 text-white" />
        )}
      </motion.button>

      {/* Chatbot Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.3 }}
            className="fixed bottom-28 right-6 w-96 h-[32rem] bg-white rounded-2xl shadow-2xl border border-border-primary z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border-primary bg-gradient-to-r from-primary-50 to-secondary-50 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 wealth-gradient-primary rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div>
                  <ThemedText variant="body" className="font-semibold text-text-primary">
                    WealthSage AI
                  </ThemedText>
                  <ThemedText variant="small" className="text-text-secondary">
                    Your Financial Assistant
                  </ThemedText>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-text-tertiary" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 && (
                <div className="text-center py-8">
                  <div className="w-12 h-12 wealth-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <ThemedText variant="body" className="font-semibold text-text-primary mb-2">
                    Welcome to WealthSage AI!
                  </ThemedText>
                  <ThemedText variant="small" className="text-text-secondary mb-4">
                    Ask me about budgeting, saving, investing, or any financial questions.
                  </ThemedText>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Budgeting Tips', 'Savings Strategies', 'Investment Basics'].map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => handleSuggestionClick(suggestion)}
                        className="px-3 py-1 bg-primary-100 text-primary-700 text-xs rounded-full hover:bg-primary-200 transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.type === 'user'
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-text-primary'
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.type === 'bot' && (
                        <Bot className="w-4 h-4 mt-1 text-primary-600 flex-shrink-0" />
                      )}
                      {message.type === 'user' && (
                        <User className="w-4 h-4 mt-1 text-white flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <ThemedText variant="small" className={`whitespace-pre-wrap ${message.type === 'user' ? '!text-white' : ''}`}>
                          {message.text}
                        </ThemedText>
                        {message.suggestions && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {message.suggestions.map((suggestion, index) => (
                              <button
                                key={index}
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="px-2 py-1 bg-white/20 text-xs rounded-full hover:bg-white/30 transition-colors"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-3 rounded-2xl">
                    <div className="flex items-center space-x-2">
                      <Bot className="w-4 h-4 text-primary-600" />
                      <Loader2 className="w-4 h-4 animate-spin text-primary-600" />
                      <ThemedText variant="small" className="text-text-secondary">
                        Thinking...
                      </ThemedText>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-border-primary">
              <div className="flex space-x-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about finances..."
                  className="flex-1 px-3 py-2 border border-border-primary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                  disabled={isLoading}
                />
                <ThemedButton
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || isLoading}
                  size="sm"
                  className="px-3 py-2"
                >
                  <Send className="w-4 h-4" />
                </ThemedButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
