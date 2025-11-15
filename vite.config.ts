import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['react', 'react-dom', 'react-router-dom']
  },
  build: {
    // Enable code splitting
    rollupOptions: {
      output: {
        // Manual chunk splitting for better caching
        manualChunks: {
          // Vendor chunks
          'react-vendor': ['react', 'react-dom'],
          'router-vendor': ['react-router-dom'],
          'ui-vendor': ['lucide-react'],
          'utils-vendor': ['axios', 'nprogress'],
          
          // Feature chunks
          'auth': [
            './src/pages/Login.jsx',
            './src/pages/Signup.jsx',
            './src/pages/ResetPassword.jsx'
          ],
          'dashboard': [
            './src/pages/Dashboard.jsx',
            './src/pages/DoctorDashboard.jsx',
            './src/pages/AdminDashboard.jsx'
          ],
          'services': [
            './src/pages/Services.jsx',
            './src/pages/ServiceDetail.jsx',
            './src/pages/DoctorSelection.jsx'
          ],
          'booking': [
            './src/pages/InstantCheckupBooking.jsx',
            './src/pages/DentalCareBooking.jsx',
            './src/components/BookingForm.jsx'
          ]
        }
      }
    },
    // Optimize chunk size
    chunkSizeWarningLimit: 1000,
    // Enable CSS code splitting
    cssCodeSplit: true,
    // Minify CSS
    cssMinify: true
  },
  server: {
    host: '0.0.0.0', // Allow network access
    port: 5173,
    strictPort: false, // Allow port flexibility
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
