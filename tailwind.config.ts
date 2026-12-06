import type { Config } from 'tailwindcss';

export default {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        vitrion: {
          bg: '#F4F7F6',
          surface: '#FFFFFF',
          ink: '#142F36',
          secondary: '#536B73',
          teal: '#0D9488',
          'teal-dark': '#0F766E',
          ai: '#7865DB',
          'ai-dark': '#5B46C4',
          mint: '#DDF5EC',
          warning: '#E9A23B',
          'warning-dark': '#9A5B0B',
          critical: '#DC525D',
          'critical-dark': '#B4232E',
          border: '#DCE5E3',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        ceramic: '0 1px 2px rgba(20, 47, 54, 0.04), 0 8px 24px -8px rgba(20, 47, 54, 0.06)',
        'ceramic-lg': '0 4px 12px rgba(20, 47, 54, 0.05), 0 20px 44px -16px rgba(20, 47, 54, 0.1)',
      },
    },
  },
  plugins: [],
} satisfies Config;
