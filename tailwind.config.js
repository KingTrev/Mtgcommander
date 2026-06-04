/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        felt: {
          900: '#0d1f15',
          800: '#122a1c',
          700: '#183524',
          600: '#1e402c',
        },
      },
    },
  },
  plugins: [],
};
