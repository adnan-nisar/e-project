/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fanvue: {
          black: '#000000',
          dark: '#050505',
          card: '#121212',
          cardBorder: 'rgba(255, 255, 255, 0.1)',
          surface: '#181818',
          lime: '#49f264',
          limeHover: '#3ee058',
          olive: '#354130',
          oliveDark: '#232b20',
          cream: '#FCF9F0',
          muted: '#8E8E93',
          mutedDark: '#636366',
        },
        brand: {
          dark: '#000000',
          darkSection: '#050505',
          darkSurface: '#121212',
          darkBorder: 'rgba(255, 255, 255, 0.1)',
          light: '#FFFFFF',
          lightAlt: '#FCF9F0',
          lime: '#49f264',
          olive: '#354130',
          violet: '#49f264', // map legacy references safely to lime
          amber: '#49f264',
          neon: '#49f264',
          muted: '#8E8E93',
          mutedDark: '#636366',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2rem',
        '4xl': '2.5rem',
      },
      animation: {
        'marquee': 'marquee 28s linear infinite',
        'marquee-reverse': 'marquee-reverse 28s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
      },
      boxShadow: {
        'lime-glow': '0 0 35px -5px rgba(73, 242, 100, 0.4)',
        'card-dark': '0 20px 40px -15px rgba(0, 0, 0, 0.8)',
      },
    },
  },
  plugins: [],
}
