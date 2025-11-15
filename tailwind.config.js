/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html', 
    './src/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
    './src/pages/**/*.{js,ts,jsx,tsx}',
    './src/contexts/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      // Custom colors for better tree shaking
      colors: {
        'dark-green': '#135052',
        'light-green': '#ACC7C1',
        'white': '#FFFFFF',
        'dark-red': '#9B2F38',
      }
    },
  },
  plugins: [],
  // Enable CSS purging for production
  purge: {
    enabled: process.env.NODE_ENV === 'production',
    content: [
      './src/**/*.{js,ts,jsx,tsx}',
      './index.html'
    ],
    options: {
      safelist: [
        // Keep essential classes that might be dynamically generated
        'rtl',
        'ltr',
        'animate-spin',
        'animate-pulse'
      ]
    }
  }
};
