/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cafe: {
          gold: '#C5A880',
          'gold-dark': '#A48962',
          espresso: '#2C1F16',
          'espresso-dark': '#1A110A',
          cream: '#FDFBF7',
          beige: '#F5EFEB',
          dark: '#121212',
          card: '#1C1C1C',
          accent: '#D4AF37'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      backgroundImage: {
        'cafe-pattern': "url('https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=1200')"
      }
    },
  },
  plugins: [],
}
