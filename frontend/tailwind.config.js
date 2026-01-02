/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          black: '#000000', // Pure black for max contrast
          gold: '#856404', // Dark high-contrast gold
          'gold-dark': '#533f03',
          white: '#ffffff', // Pure white
          gray: '#f0f0f0',
          'text-gray': '#333333', // Dark gray for secondary text
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'], // Assuming Inter is available or fallback
        serif: ['Playfair Display', 'Georgia', 'serif'], // For headers if needed
      }
    },
  },
  plugins: [],
}

