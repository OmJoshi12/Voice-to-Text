/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        sidebar: 'rgb(var(--sidebar) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        panel: 'rgb(var(--panel) / <alpha-value>)',
        panel2: 'rgb(var(--panel2) / <alpha-value>)',
        text: 'rgb(var(--primary) / <alpha-value>)',
        muted: 'rgb(var(--secondary) / <alpha-value>)',
        primary: 'rgb(var(--primary) / <alpha-value>)',
        secondary: 'rgb(var(--secondary) / <alpha-value>)',
        border: 'rgb(var(--border) / <alpha-value>)',
        overlay: 'rgb(var(--overlay) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        accentCyan: 'rgb(var(--accentCyan) / <alpha-value>)',
        accentViolet: 'rgb(var(--accentViolet) / <alpha-value>)',
        danger: '#ef4444',
        ok: '#22c55e'
      }
    }
  },
  plugins: []
}
