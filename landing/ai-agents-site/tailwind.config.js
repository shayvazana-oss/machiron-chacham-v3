/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  future: { hoverOnlyWhenSupported: true }, // no sticky hover styles after a tap on touch screens
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Bright page: white ground, warm grey panels, one violet for actions, the agents' colours as accents. Values live in src/index.css.
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        card: token('card'),
        ink: token('ink'),
        muted: token('muted'),
        line: token('line'),
        accent: token('accent'),
        'accent-ink': token('accent-ink'),
        ok: token('ok'),
        bad: token('bad'),
        'accent-hi': token('accent-hi'),
        night: '#0C0F0B', // fixed dark used on top of media, same in both themes
      },
      fontFamily: {
        display: ['"Heebo Variable"', 'system-ui', 'sans-serif'],
        body: ['"Heebo Variable"', 'system-ui', 'sans-serif'],
        mono: ['"Heebo Variable"', 'system-ui', 'sans-serif'], // labels use the same family, no monospace
      },
      // Radius rule: media and panels 24px, small tiles 16px, inputs 12px, buttons full pill.
      borderRadius: { media: '24px', tile: '16px', field: '12px' },
      maxWidth: { page: '1240px' },
    },
  },
  plugins: [],
}
