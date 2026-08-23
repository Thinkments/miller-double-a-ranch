/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        ranch: {
          50: '#faf6f0',
          100: '#f3ebd9',
          200: '#e6d4b2',
          300: '#d7b985',
          400: '#ca9e5e',
          500: '#be853f',
          600: '#a86c33',
          700: '#86512b',
          800: '#6d4227',
          900: '#583623',
          950: '#321c11',
        },
        forest: {
          800: '#1c2e24',
          900: '#14211a',
          950: '#0b140f',
        }
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
