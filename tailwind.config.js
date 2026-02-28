/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        allos: {
          50: '#f0f7f4',
          100: '#d9ede3',
          200: '#b5dbca',
          300: '#84c1a9',
          400: '#56a486',
          500: '#3a8a6d',
          600: '#2a6e56',
          700: '#235946',
          800: '#1f4739',
          900: '#1b3b30',
          950: '#0d211b',
        },
        surface: {
          50: '#f8f9fa',
          100: '#f1f3f5',
          200: '#e9ecef',
          300: '#dee2e6',
          400: '#ced4da',
          500: '#adb5bd',
          600: '#868e96',
          700: '#495057',
          800: '#343a40',
          900: '#212529',
        }
      },
      fontFamily: {
        display: ['"DM Serif Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
