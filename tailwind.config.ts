import type { Config } from 'tailwindcss'
import tokens from './src/design-system/tailwind-tokens.json'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      spacing: tokens.spacing,
      fontSize: tokens.fontSize as unknown as Record<string, [string, { lineHeight: string }]>,
      fontWeight: tokens.fontWeight,
      colors: {
        canvas: 'var(--canvas)',
        surface: 'var(--surface)',
        raised: 'var(--raised)',
        sunken: 'var(--sunken)',
        line: 'var(--line)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        grass: 'var(--grass)',
        'grass-ink': 'var(--grass-ink)',
        'grass-soft': 'var(--grass-soft)',
        lilac: 'var(--lilac)',
        'lilac-soft': 'var(--lilac-soft)',
        danger: 'var(--danger)',
      },
      borderRadius: {
        ...tokens.borderRadius,
        // Brand ・ Rounding, мода Medium: card = rounding/xl, control = rounding/m,
        // chip = rounding/xs. Прежние 10px у чипа не было ни в одной моде.
        card: 'var(--radius-card)',
        control: 'var(--radius-control)',
        chip: 'var(--radius-chip)',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'Golos Text', '-apple-system', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        pop: 'var(--shadow-pop)',
      },
    },
  },
  plugins: [],
} satisfies Config
