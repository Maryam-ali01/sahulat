export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        lg: '2rem',
      },
      screens: {
        '2xl': '1280px',
      },
    },
    extend: {
      colors: {
        emerald: {
          50: '#ecfdf3',
          100: '#d1fae0',
          200: '#a6f3c5',
          300: '#6ee7a5',
          400: '#34d17f',
          500: '#12b862',
          600: '#0a9a50',
          700: '#0b7a41',
          800: '#0d5f37',
          900: '#0a4a2c',
          950: '#04301c',
        },
        brand: {
          DEFAULT: '#0b7a41',
          dark: '#064a2a',
          deep: '#04301c',
          soft: '#ecfdf3',
          mint: '#d1fae0',
          accent: '#12b862',
        },
        ink: {
          900: '#0f1f17',
          700: '#33443b',
          500: '#5f7068',
          400: '#8a998f',
          300: '#b9c4bd',
        },
        surface: {
          DEFAULT: '#ffffff',
          muted: '#f5f8f6',
          border: '#e3ebe6',
        },
        gold: {
          400: '#f5b83d',
          500: '#e9a21b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['4.25rem', { lineHeight: '1.05', letterSpacing: '-0.03em', fontWeight: '800' }],
        'display-lg': ['3.25rem', { lineHeight: '1.08', letterSpacing: '-0.025em', fontWeight: '800' }],
        'display-md': ['2.5rem', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '700' }],
        'heading-lg': ['1.75rem', { lineHeight: '1.25', letterSpacing: '-0.015em', fontWeight: '700' }],
        'heading-md': ['1.375rem', { lineHeight: '1.3', letterSpacing: '-0.01em', fontWeight: '700' }],
        'heading-sm': ['1.125rem', { lineHeight: '1.4', fontWeight: '600' }],
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(10, 74, 44, 0.04), 0 4px 16px rgba(10, 74, 44, 0.06)',
        card: '0 2px 4px rgba(10, 74, 44, 0.04), 0 12px 32px rgba(10, 74, 44, 0.08)',
        lift: '0 4px 8px rgba(10, 74, 44, 0.06), 0 20px 48px rgba(10, 74, 44, 0.14)',
        glow: '0 8px 24px rgba(18, 184, 98, 0.35)',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #0b7a41 0%, #064a2a 100%)',
        'brand-gradient-soft': 'linear-gradient(135deg, #12b862 0%, #0b7a41 100%)',
        'hero-glow': 'radial-gradient(60% 60% at 80% 20%, rgba(18, 184, 98, 0.18) 0%, rgba(255, 255, 255, 0) 70%)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.35s ease-out both',
        'slide-in': 'slide-in 0.25s ease-out both',
      },
    },
  },
  plugins: [],
}
