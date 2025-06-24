module.exports = {
  content: ['./src/**/*.{astro,html,js}'],
  theme: {
    extend: {
      colors: {
        primary: '#0d1b2a',
        accent: '#f1c40f'
      }
    }
  },
  plugins: [require('@tailwindcss/line-clamp')]
};
