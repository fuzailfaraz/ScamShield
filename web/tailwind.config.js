export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', ink: 'var(--ink)', mute: 'var(--mute)', card: 'var(--card)', line: 'var(--line)',
        violet: '#7C5CFF', lime: '#C6FF3D', scam: '#FF3B5C', sus: '#FFC247', safe: '#3DFFB0',
      },
      fontFamily: { head: ['"Space Grotesk"', 'sans-serif'], body: ['Inter', 'sans-serif'], ur: ['"Noto Nastaliq Urdu"', 'serif'] },
      borderRadius: { xl2: '24px', xl3: '28px' },
    },
  },
  plugins: [],
}
