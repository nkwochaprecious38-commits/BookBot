import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        teal: { DEFAULT: '#00a4bd', 500: '#20aac1', 600: '#00a4bd', 700: '#0a8fa5', 100: '#d6f1f6' },
        mint: '#01bda5',
        ink: '#222222',
        navy: '#101d3d',
        slate: { footer: '#33475b', soft: '#f2f5f8', text: '#516f90' },
        amber: { brand: '#ffaf03' },
      },
      fontFamily: {
        display: ['Oswald', 'Arial Narrow', 'sans-serif'],
        body: ['"PT Sans Narrow"', 'Arial Narrow', 'sans-serif'],
        ui: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 16px rgba(0,0,0,.12)',
        float: '0 30px 40px -12px rgba(0,0,0,.28)',
        btn: '0 3px 8px rgba(0,0,0,.2)',
      },
      maxWidth: { site: '1440px' },
    },
  },
  plugins: [],
};
export default config;
