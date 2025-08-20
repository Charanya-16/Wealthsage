import React, { createContext, useContext, useEffect } from 'react';
import { studentTheme, generateCSSVariables, baseTheme } from '../styles/themes';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  // Use single professional theme (student theme with teal + copper)
  const currentTheme = studentTheme;

  // Apply theme on mount
  useEffect(() => {
    const root = document.documentElement;
    const cssVars = generateCSSVariables(currentTheme);

    Object.entries(cssVars).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Apply base theme styles
    root.style.setProperty('--font-primary', baseTheme.fonts.primary);
    root.style.setProperty('--font-secondary', baseTheme.fonts.secondary);
    root.style.setProperty('--font-mono', baseTheme.fonts.mono);
  }, []);

  const value = {
    theme: currentTheme,
    baseTheme
  };

  return (
    <ThemeContext.Provider value={value}>
      <div className="theme-root font-primary">
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

// Utility component for theme-aware styling
export const ThemedCard = ({ children, className = '', variant = 'default', ...props }) => {
  const baseClasses = 'rounded-2xl transition-all duration-200';
  
  const variants = {
    default: 'bg-background-secondary border border-primary-100 shadow-md hover:shadow-lg',
    elevated: 'bg-background-secondary border border-primary-100 shadow-lg hover:shadow-xl',
    subtle: 'bg-background-tertiary border border-primary-50 shadow-sm hover:shadow-md',
    accent: 'bg-primary-50 border border-primary-200 shadow-md hover:shadow-lg'
  };

  return (
    <div 
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

// Utility component for theme-aware buttons
export const ThemedButton = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  as: Component = 'button',
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-primary-600 hover:bg-primary-700 text-white focus:ring-primary-500 shadow-md hover:shadow-lg transform hover:scale-105',
    secondary: 'bg-secondary-600 hover:bg-secondary-700 text-white focus:ring-secondary-500 shadow-md hover:shadow-lg transform hover:scale-105',
    outline: 'border-2 border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white focus:ring-primary-500',
    ghost: 'text-primary-600 hover:bg-primary-50 focus:ring-primary-500',
    danger: 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 shadow-md hover:shadow-lg'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
    xl: 'px-8 py-4 text-xl'
  };

  return (
    <Component
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </Component>
  );
};

// Utility component for theme-aware inputs
export const ThemedInput = ({ 
  className = '', 
  error = false,
  ...props 
}) => {
  const baseClasses = 'w-full px-4 py-3 rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 bg-background-primary';
  
  const stateClasses = error 
    ? 'border-red-300 focus:border-red-500 focus:ring-red-500' 
    : 'border-primary-200 focus:border-primary-500 focus:ring-primary-500 hover:border-primary-300';

  return (
    <input
      className={`${baseClasses} ${stateClasses} ${className}`}
      {...props}
    />
  );
};

// Utility component for theme-aware text
export const ThemedText = ({
  children,
  variant = 'body',
  className = '',
  as,
  ...props
}) => {
  const variants = {
    h1: 'text-4xl font-bold text-text-primary font-secondary',
    h2: 'text-3xl font-bold text-text-primary font-secondary',
    h3: 'text-2xl font-semibold text-text-primary font-secondary',
    h4: 'text-xl font-semibold text-text-primary font-secondary',
    h5: 'text-lg font-medium text-text-primary font-secondary',
    h6: 'text-base font-medium text-text-primary font-secondary',
    body: 'text-base text-text-primary',
    small: 'text-sm text-text-secondary',
    caption: 'text-xs text-text-tertiary',
    lead: 'text-lg text-text-primary font-medium'
  };

  const Component = as || (variant.startsWith('h') ? variant : 'p');

  return (
    <Component
      className={`${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};
