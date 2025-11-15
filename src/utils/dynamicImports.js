// Dynamic import utilities for code splitting
// This helps reduce initial bundle size by loading libraries on demand

// Dynamic import for heavy libraries
export const loadAxios = () => import('axios');
export const loadNProgress = () => import('nprogress');

// Dynamic import for large components
export const loadChart = () => import('chart.js');
export const loadDateFns = () => import('date-fns');

// Dynamic import for heavy pages
export const loadAdminDashboard = () => import('../pages/AdminDashboard');
export const loadDoctorDashboard = () => import('../pages/DoctorDashboard');
export const loadDashboard = () => import('../pages/Dashboard');

// Dynamic import for heavy components
export const loadBookingForm = () => import('../components/BookingForm');
export const loadServiceDetail = () => import('../pages/ServiceDetail');
export const loadAdvices = () => import('../pages/Advices');












