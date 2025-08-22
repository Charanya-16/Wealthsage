// Theme utility functions for consistent color usage

/**
 * Get a theme color with fallback
 * @param {string} colorPath - Color path like 'primary-600' or 'secondary-500'
 * @param {string} fallback - Fallback hex color
 * @returns {string} CSS color value
 */
export const getThemeColor = (colorPath, fallback) => {
  return `var(--color-${colorPath}, ${fallback})`;
};

/**
 * Common theme colors with fallbacks
 */
export const themeColors = {
  // Primary colors
  primary: {
    50: getThemeColor('primary-50', '#f0fdfa'),
    100: getThemeColor('primary-100', '#ccfbf1'),
    200: getThemeColor('primary-200', '#99f6e4'),
    300: getThemeColor('primary-300', '#5eead4'),
    400: getThemeColor('primary-400', '#2dd4bf'),
    500: getThemeColor('primary-500', '#14b8a6'),
    600: getThemeColor('primary-600', '#0d9488'),
    700: getThemeColor('primary-700', '#0f766e'),
    800: getThemeColor('primary-800', '#115e59'),
    900: getThemeColor('primary-900', '#134e4a'),
  },
  
  // Secondary colors
  secondary: {
    50: getThemeColor('secondary-50', '#fdf8f6'),
    100: getThemeColor('secondary-100', '#f2e8e5'),
    200: getThemeColor('secondary-200', '#eaddd7'),
    300: getThemeColor('secondary-300', '#e0c4b7'),
    400: getThemeColor('secondary-400', '#d69e89'),
    500: getThemeColor('secondary-500', '#cd7c5c'),
    600: getThemeColor('secondary-600', '#b86441'),
    700: getThemeColor('secondary-700', '#a0522d'),
    800: getThemeColor('secondary-800', '#8b4513'),
    900: getThemeColor('secondary-900', '#723b13'),
  },
  
  // Background colors
  background: {
    primary: getThemeColor('background-primary', '#fefcfb'),
    secondary: getThemeColor('background-secondary', '#faf8f7'),
    tertiary: getThemeColor('background-tertiary', '#f5f3f2'),
    accent: getThemeColor('background-accent', '#f0ede8')
  },
  
  // Text colors
  text: {
    primary: getThemeColor('text-primary', '#1f2937'),
    secondary: getThemeColor('text-secondary', '#6b7280'),
    tertiary: getThemeColor('text-tertiary', '#9ca3af'),
    inverse: getThemeColor('text-inverse', '#ffffff')
  }
};

/**
 * Create inline styles for theme colors
 * @param {string} colorPath - Color path like 'primary-600'
 * @param {string} fallback - Fallback hex color
 * @returns {object} Style object
 */
export const createColorStyle = (colorPath, fallback) => ({
  color: getThemeColor(colorPath, fallback)
});

/**
 * Create background color styles
 * @param {string} colorPath - Color path like 'primary-600'
 * @param {string} fallback - Fallback hex color
 * @returns {object} Style object
 */
export const createBgColorStyle = (colorPath, fallback) => ({
  backgroundColor: getThemeColor(colorPath, fallback)
});

export default themeColors;
