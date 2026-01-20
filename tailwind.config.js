module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        wice: {
          primary: '#1a237e',
          accent: '#00bcd4',
          secondary: '#f9a825',
          bg: '#f4f6fb',
          text: '#222b45',
          // New Wice Logistics colors added below
          darkBlue: '#1e3a8a',
          lightBlue: '#0ea5e9',
          orange: '#f97316',
          background: '#f8fafc',
          cardBg: '#ffffff',
          textDark: '#1e293b',
          textLight: '#64748b',
        },
      },
      fontFamily: {
        wice: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};