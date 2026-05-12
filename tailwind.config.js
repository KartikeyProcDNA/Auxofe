/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        customStart: '#001E96',
        customMiddle: '#005CD9',
        customEnd: '#008CE3',
      },
      backgroundImage: {
        'custom-gradient': 'linear-gradient(to right, #001E96, #005CD9, #008CE3)',
      },
    },
  },
  plugins: [],
};
