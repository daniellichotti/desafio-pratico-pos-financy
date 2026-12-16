/** @type {import('tailwindcss').Config} */
import tailwindcssAnimate from 'tailwindcss-animate'

// Tokens do Style Guide do Figma
const palette = (dark, base, light) => ({ dark, base, light })

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        brand: palette('#124B2B', '#1F6F43'),
        gray: {
          100: '#F8F9FA',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#111827',
        },
        danger: '#EF4444',
        success: '#19AD70',
        blue: palette('#1D4ED8', '#2563EB', '#DBEAFE'),
        purple: palette('#7E22CE', '#9333EA', '#F3E8FF'),
        pink: palette('#BE185D', '#DB2777', '#FCE7F3'),
        red: palette('#B91C1C', '#DC2626', '#FEE2E2'),
        orange: palette('#C2410C', '#EA580C', '#FFEDD5'),
        yellow: palette('#A16207', '#CA8A04', '#F7F3CA'),
        green: palette('#15803D', '#16A34A', '#E0FAE9'),
      },
    },
  },
  plugins: [tailwindcssAnimate],
}
