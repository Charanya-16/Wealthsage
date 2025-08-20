/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'primary': ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        'secondary': ['Poppins', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      colors: {
        // Theme-aware colors using CSS variables
        primary: {
          50: 'var(--color-primary-50, #f0fdfa)',
          100: 'var(--color-primary-100, #ccfbf1)',
          200: 'var(--color-primary-200, #99f6e4)',
          300: 'var(--color-primary-300, #5eead4)',
          400: 'var(--color-primary-400, #2dd4bf)',
          500: 'var(--color-primary-500, #14b8a6)',
          600: 'var(--color-primary-600, #0d9488)',
          700: 'var(--color-primary-700, #0f766e)',
          800: 'var(--color-primary-800, #115e59)',
          900: 'var(--color-primary-900, #134e4a)',
        },
        secondary: {
          50: 'var(--color-secondary-50, #fdf8f6)',
          100: 'var(--color-secondary-100, #f2e8e5)',
          200: 'var(--color-secondary-200, #eaddd7)',
          300: 'var(--color-secondary-300, #e0c4b7)',
          400: 'var(--color-secondary-400, #d69e89)',
          500: 'var(--color-secondary-500, #cd7c5c)',
          600: 'var(--color-secondary-600, #b86441)',
          700: 'var(--color-secondary-700, #a0522d)',
          800: 'var(--color-secondary-800, #8b4513)',
          900: 'var(--color-secondary-900, #723b13)',
        },
        background: {
          primary: 'var(--color-background-primary, #fefcfb)',
          secondary: 'var(--color-background-secondary, #faf8f7)',
          tertiary: 'var(--color-background-tertiary, #f5f3f2)',
          accent: 'var(--color-background-accent, #f0ede8)'
        },
        text: {
          primary: 'var(--color-text-primary, #1f2937)',
          secondary: 'var(--color-text-secondary, #6b7280)',
          tertiary: 'var(--color-text-tertiary, #9ca3af)',
          inverse: 'var(--color-text-inverse, #ffffff)'
        }
      },
      animation: {
        'fade-in': 'wealthFadeIn 0.5s ease-out',
        'slide-up': 'wealthSlideUp 0.6s ease-out',
        'scale-in': 'wealthScaleIn 0.4s ease-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        wealthFadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        wealthSlideUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        wealthScaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      boxShadow: {
        'wealth-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'wealth-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'wealth-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'wealth-xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}
