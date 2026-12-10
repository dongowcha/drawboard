export default {
  content: ['./index.html', './*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        porcelain: '#FAF7F2',
        espresso: '#2B2623',
        sand: '#E6DDD0',
        cream: '#F3ECE2',
        taupe: '#7A6F67',
        terracotta: {
          DEFAULT: '#C86D51',
          dark: '#AE573D',
          soft: '#F6E3DC',
        },
      },
      boxShadow: {
        editorial: '0 2px 12px rgba(43, 38, 35, 0.06)',
        card: '0 10px 28px rgba(43, 38, 35, 0.12)',
      },
    },
  },
  plugins: [],
};
