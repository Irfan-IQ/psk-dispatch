/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7fa',
          100: '#e4e9f0',
          500: '#4f6d8a',
          600: '#3b5571',
          700: '#2d4258',
          800: '#1f2d3d',
          900: '#141c27',
        },
        channel: {
          whatsapp: '#25D366',
          shopify: '#8b5cf6',
          website: '#2563eb',
          local: '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06)',
      },
    },
  },
  plugins: [],
};
