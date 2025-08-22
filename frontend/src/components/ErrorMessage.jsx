import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { ThemedButton, ThemedText } from './ThemeProvider';

const ErrorMessage = ({ 
  message = "Something went wrong", 
  onRetry,
  showRetry = true 
}) => {
  return (
    <div className="text-center py-12">
      <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <AlertCircle className="h-8 w-8 text-red-600" />
      </div>
      <ThemedText variant="h3" className="font-semibold mb-2 text-red-900">
        Oops! Something went wrong
      </ThemedText>
      <ThemedText variant="body" className="text-text-secondary mb-4">
        {message}
      </ThemedText>
      {showRetry && onRetry && (
        <ThemedButton
          variant="ghost"
          onClick={onRetry}
          className="hover:scale-105 transition-transform duration-200"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Try Again
        </ThemedButton>
      )}
    </div>
  );
};

export default ErrorMessage;
