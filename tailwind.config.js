/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        script: ['"Dancing Script"', 'cursive'],
        sans: ['"Quicksand"', 'system-ui', 'sans-serif'],
      },
      colors: {
        night: '#0F172A',
        pastelPink: '#FFD1DC',
        warmGold: '#FBBF24',
        velvetRed: '#BE123C',
      },
    },
  },
  plugins: [],
};
