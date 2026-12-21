/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        abuela: '#FFFDF7',
        brand: '#0F766E',
      },
    },
  },
  plugins: [],
};
