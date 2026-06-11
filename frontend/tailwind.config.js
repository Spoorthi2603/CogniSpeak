/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#e8eaf6', 100: '#c5cae9', 200: '#9fa8da', 300: '#7986cb',
          400: '#5c6bc0', 500: '#3949ab', 600: '#303f9f', 700: '#283593',
          800: '#1E2761', 900: '#1a237e', 950: '#0d1347',
        },
        electric: {
          300: '#74b9ff', 400: '#63a8f0', 500: '#4A90D9',
          600: '#3a7bc8', 700: '#2c6ab7',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(74,144,217,0.3)' },
          '100%': { boxShadow: '0 0 20px rgba(74,144,217,0.8)' },
        },
      },
    },
  },
  plugins: [],
}
