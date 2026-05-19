/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'serif'],
        sans: ['system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        sage: {
          50: '#f4f7f4',
          100: '#e6ede6',
          200: '#cddccd',
          300: '#a8c1a8',
          400: '#7da07d',
          500: '#5a825a',
          600: '#456645',
          700: '#385138',
          800: '#2e412e',
          900: '#273627',
        },
        clay: {
          50: '#fdf6f0',
          100: '#faeade',
          200: '#f4d2bb',
          300: '#ecb48e',
          400: '#e28e5f',
          500: '#d9703c',
          600: '#c45830',
          700: '#a3442a',
          800: '#833828',
          900: '#6a2f24',
        },
        mist: {
          50: '#f0f4f8',
          100: '#dde6ef',
          200: '#bacede',
          300: '#8eb0cb',
          400: '#638eb5',
          500: '#44719d',
          600: '#355982',
          700: '#2c486a',
          800: '#273d59',
          900: '#24344b',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.7' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
