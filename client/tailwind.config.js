/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F6F2',
        ink: '#16211F',
        muted: '#5C6B67',
        line: '#DDE3DF',
        danger: '#B3261E',
        chalk: {
          50: '#EEF5F3',
          100: '#D7E8E3',
          600: '#1F6F63',
          700: '#185A50',
          800: '#124640',
        },
        marigold: {
          400: '#F2B134',
          500: '#E39F1B',
        },
      },
      fontFamily: {
        display: ['Newsreader', 'Georgia', 'serif'],
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
