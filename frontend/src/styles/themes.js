// Professional WealthSage Theme System
// Handcrafted color palettes for different user roles

export const baseTheme = {
  // Typography
  fonts: {
    primary: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    secondary: "'Poppins', sans-serif",
    mono: "'JetBrains Mono', 'Fira Code', monospace"
  },
  
  // Spacing scale (Tailwind-compatible)
  spacing: {
    xs: '0.5rem',    // 8px
    sm: '0.75rem',   // 12px
    md: '1rem',      // 16px
    lg: '1.5rem',    // 24px
    xl: '2rem',      // 32px
    '2xl': '3rem',   // 48px
    '3xl': '4rem'    // 64px
  },
  
  // Border radius
  radius: {
    sm: '0.375rem',  // 6px
    md: '0.5rem',    // 8px
    lg: '0.75rem',   // 12px
    xl: '1rem',      // 16px
    '2xl': '1.5rem', // 24px
    '3xl': '2rem'    // 32px
  },
  
  // Shadows
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)'
  }
};

// Student Theme - Deep Teal + Copper + Warm Whites
export const studentTheme = {
  name: 'student',
  colors: {
    // Primary palette - Deep Teal
    primary: {
      50: '#f0fdfa',   // Very light teal
      100: '#ccfbf1',  // Light teal
      200: '#99f6e4',  // Soft teal
      300: '#5eead4',  // Medium teal
      400: '#2dd4bf',  // Bright teal
      500: '#14b8a6',  // Main teal
      600: '#0d9488',  // Deep teal
      700: '#0f766e',  // Darker teal
      800: '#115e59',  // Very dark teal
      900: '#134e4a'   // Deepest teal
    },
    
    // Secondary palette - Warm Copper
    secondary: {
      50: '#fdf8f6',   // Very light copper
      100: '#f2e8e5',  // Light copper
      200: '#eaddd7',  // Soft copper
      300: '#e0c4b7',  // Medium copper
      400: '#d69e89',  // Bright copper
      500: '#cd7c5c',  // Main copper
      600: '#b86441',  // Deep copper
      700: '#a0522d',  // Darker copper
      800: '#8b4513',  // Very dark copper
      900: '#723b13'   // Deepest copper
    },
    
    // Background colors - Warm off-whites
    background: {
      primary: '#fefcfb',    // Main background
      secondary: '#faf8f7',  // Card backgrounds
      tertiary: '#f5f3f2',   // Subtle backgrounds
      accent: '#f0ede8'      // Accent backgrounds
    },
    
    // Text colors
    text: {
      primary: '#1f2937',    // Main text
      secondary: '#6b7280',  // Secondary text
      tertiary: '#9ca3af',   // Muted text
      inverse: '#ffffff'     // White text
    },
    
    // Status colors
    success: '#10b981',      // Green
    warning: '#f59e0b',      // Amber
    error: '#ef4444',        // Red
    info: '#3b82f6'          // Blue
  }
};

// Professional Theme - Plum + Sage + Gold
export const professionalTheme = {
  name: 'professional',
  colors: {
    // Primary palette - Deep Plum
    primary: {
      50: '#faf7ff',
      100: '#f3ecff',
      200: '#e9d8ff',
      300: '#d8b9ff',
      400: '#c084fc',
      500: '#a855f7',   // Main plum
      600: '#9333ea',
      700: '#7c2d12',
      800: '#6b21a8',
      900: '#581c87'
    },
    
    // Secondary palette - Sage Green
    secondary: {
      50: '#f6f7f6',
      100: '#e3e8e3',
      200: '#c7d2c7',
      300: '#a3b8a3',
      400: '#7a9a7a',
      500: '#5a7c5a',   // Main sage
      600: '#4a6741',
      700: '#3d5235',
      800: '#32422c',
      900: '#2a3625'
    },
    
    // Background colors
    background: {
      primary: '#fefefe',
      secondary: '#fafafa',
      tertiary: '#f5f5f5',
      accent: '#f0f0f0'
    },
    
    // Text colors
    text: {
      primary: '#1f2937',
      secondary: '#6b7280',
      tertiary: '#9ca3af',
      inverse: '#ffffff'
    },
    
    // Status colors
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6'
  }
};

// Women Theme - Coral Copper + Soft Pink
export const womenTheme = {
  name: 'women',
  colors: {
    // Primary palette - Coral Copper
    primary: {
      50: '#fef7f0',
      100: '#feecdc',
      200: '#fcd9bd',
      300: '#fdba8c',
      400: '#ff8a4c',
      500: '#ff5a1f',   // Main coral
      600: '#ea580c',
      700: '#c2410c',
      800: '#9a3412',
      900: '#7c2d12'
    },
    
    // Secondary palette - Soft Pink
    secondary: {
      50: '#fdf2f8',
      100: '#fce7f3',
      200: '#fbcfe8',
      300: '#f9a8d4',
      400: '#f472b6',
      500: '#ec4899',   // Main pink
      600: '#db2777',
      700: '#be185d',
      800: '#9d174d',
      900: '#831843'
    },
    
    // Background colors
    background: {
      primary: '#fffbfa',
      secondary: '#fef7f0',
      tertiary: '#fef2f2',
      accent: '#fdf2f8'
    },
    
    // Text colors
    text: {
      primary: '#1f2937',
      secondary: '#6b7280',
      tertiary: '#9ca3af',
      inverse: '#ffffff'
    },
    
    // Status colors
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6'
  }
};

// Elderly Theme - High contrast with larger elements
export const elderlyTheme = {
  name: 'elderly',
  colors: {
    // Primary palette - Deep Navy (high contrast)
    primary: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',   // Main navy
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a'
    },
    
    // Secondary palette - Warm Gold (high contrast)
    secondary: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',   // Main gold
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f'
    },
    
    // Background colors - Higher contrast
    background: {
      primary: '#ffffff',
      secondary: '#f8fafc',
      tertiary: '#f1f5f9',
      accent: '#e2e8f0'
    },
    
    // Text colors - Higher contrast
    text: {
      primary: '#0f172a',    // Darker text
      secondary: '#334155',  // Darker secondary
      tertiary: '#64748b',   // Darker tertiary
      inverse: '#ffffff'
    },
    
    // Status colors - Higher contrast
    success: '#059669',
    warning: '#d97706',
    error: '#dc2626',
    info: '#2563eb'
  }
};

// Theme selector function
export const getTheme = (role) => {
  switch (role?.toLowerCase()) {
    case 'professional':
      return professionalTheme;
    case 'homemaker':
    case 'women':
      return womenTheme;
    case 'elderly':
    case 'elder':
      return elderlyTheme;
    case 'student':
    default:
      return studentTheme;
  }
};

// CSS custom properties generator
export const generateCSSVariables = (theme) => {
  const cssVars = {};
  
  // Generate CSS variables for colors
  Object.entries(theme.colors).forEach(([category, colors]) => {
    if (typeof colors === 'object' && colors !== null) {
      Object.entries(colors).forEach(([shade, value]) => {
        cssVars[`--color-${category}-${shade}`] = value;
      });
    } else {
      cssVars[`--color-${category}`] = colors;
    }
  });
  
  return cssVars;
};

// Tailwind config extension
export const tailwindThemeExtension = {
  fontFamily: {
    'primary': baseTheme.fonts.primary.split(','),
    'secondary': baseTheme.fonts.secondary.split(','),
    'mono': baseTheme.fonts.mono.split(',')
  },
  
  colors: {
    // These will be overridden by CSS variables
    primary: {
      50: 'var(--color-primary-50)',
      100: 'var(--color-primary-100)',
      200: 'var(--color-primary-200)',
      300: 'var(--color-primary-300)',
      400: 'var(--color-primary-400)',
      500: 'var(--color-primary-500)',
      600: 'var(--color-primary-600)',
      700: 'var(--color-primary-700)',
      800: 'var(--color-primary-800)',
      900: 'var(--color-primary-900)'
    },
    secondary: {
      50: 'var(--color-secondary-50)',
      100: 'var(--color-secondary-100)',
      200: 'var(--color-secondary-200)',
      300: 'var(--color-secondary-300)',
      400: 'var(--color-secondary-400)',
      500: 'var(--color-secondary-500)',
      600: 'var(--color-secondary-600)',
      700: 'var(--color-secondary-700)',
      800: 'var(--color-secondary-800)',
      900: 'var(--color-secondary-900)'
    },
    background: {
      primary: 'var(--color-background-primary)',
      secondary: 'var(--color-background-secondary)',
      tertiary: 'var(--color-background-tertiary)',
      accent: 'var(--color-background-accent)'
    }
  }
};
