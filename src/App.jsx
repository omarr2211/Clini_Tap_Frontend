import React, { useContext, useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import { ReviewProvider } from './contexts/ReviewContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { useTranslation } from 'react-i18next';
import './i18n';

// Import essential components
import Header from './components/Header';
import Footer from './components/Footer';
import RouteProgress from './components/RouteProgress';
import AutoRedirectWatcher from './components/AutoRedirectWatcher';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundaryContent from './components/ErrorBoundary';

// Lazy load components
const ArabicTerms = lazy(() => import('./components/ArabicTerms'));
const DoctorTerms = lazy(() => import('./components/DoctorTerms'));

// Lazy load pages for code splitting
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const DoctorLogin = lazy(() => import('./pages/DoctorLogin'));
const Signup = lazy(() => import('./pages/Signup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DoctorDashboard = lazy(() => import('./pages/DoctorDashboard'));
const InstantCheckupBooking = lazy(() => import('./pages/InstantCheckupBooking'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const About = lazy(() => import('./pages/About'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Advices = lazy(() => import('./pages/Advices'));
const JoinTeam = lazy(() => import('./pages/JoinTeam'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const Profile = lazy(() => import('./pages/Profile'));
const DoctorSelection = lazy(() => import('./pages/DoctorSelection'));
const PatientDetails = lazy(() => import('./pages/PatientDetails'));
const BookingConfirmation = lazy(() => import('./pages/BookingConfirmation'));
const WaitingForConfirmation = lazy(() => import('./pages/WaitingForConfirmation'));
const BookingSuccess = lazy(() => import('./pages/BookingSuccess'));
const PaymentPending = lazy(() => import('./pages/PaymentPending'));
const PaymentResult = lazy(() => import('./pages/PaymentResult'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const SupervisorLogin = lazy(() => import('./pages/SupervisorLogin'));
const SupervisorDashboard = lazy(() => import('./pages/SupervisorDashboard'));
const DentalCareBooking = lazy(() => import('./pages/DentalCareBooking'));

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('❌ React Error Boundary caught an error:', error);
    console.error('❌ Error info:', errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <ErrorBoundaryContent 
          error={this.state.error} 
          onReload={() => window.location.reload()} 
        />
      );
    }

    return this.props.children;
  }
}

// Wrapper component to conditionally render footer and emergency button
const AppContent = () => {
  const { user, isLoading } = useContext(AuthContext);
  const { i18n } = useTranslation();
  const location = useLocation();
  
  // Hide footer and emergency button for admin pages
  const isAdminPage = user?.role === 'admin' || location.pathname === '/admin';
  const isSupervisorPage = user?.role === 'supervisor' || location.pathname === '/supervisor-dashboard';
  const isAdminOrSupervisorPage = isAdminPage || isSupervisorPage;

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  const isRTL = i18n.language === 'ar';
  
  return (
    <div className={`min-h-screen bg-gray-50 ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <RouteProgress />
      <AutoRedirectWatcher />
      <Header />
      <main className="min-h-screen">
        <Suspense fallback={
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading page...</p>
            </div>
          </div>
        }>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/doctor-login" element={<DoctorLogin />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:serviceId" element={<ServiceDetail />} />
            <Route path="/dental-care-booking" element={<DentalCareBooking />} />
    
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/advices" element={<Advices />} />
            <Route path="/join-team" element={<JoinTeam />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/terms-arabic" element={<ArabicTerms />} />
            <Route path="/terms-doctor" element={<DoctorTerms />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* User-Only Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['user']}>
                <Dashboard />
              </ProtectedRoute>
            } />

            {/* <Route path="/instant-checkup-booking" element={<InstantCheckupBooking />} /> - HIDDEN FOR NOW */}
            <Route path="/doctor-selection" element={
              <ProtectedRoute allowedRoles={['user']}>
                <DoctorSelection />
              </ProtectedRoute>
            } />
            
            <Route path="/patient-details" element={
              <ProtectedRoute allowedRoles={['user']}>
                <PatientDetails />
              </ProtectedRoute>
            } />
            
            <Route path="/booking-confirmation" element={
              <ProtectedRoute allowedRoles={['user']}>
                <BookingConfirmation />
              </ProtectedRoute>
            } />
            <Route path="/waiting-for-confirmation" element={
              <ProtectedRoute allowedRoles={['user']}>
                <WaitingForConfirmation />
              </ProtectedRoute>
            } />
            <Route path="/payment-pending" element={
              <ProtectedRoute allowedRoles={['user']}>
                <PaymentPending />
              </ProtectedRoute>
            } />
            <Route path="/payment-result" element={
              <ProtectedRoute allowedRoles={['user']}>
                <PaymentResult />
              </ProtectedRoute>
            } />
            <Route path="/booking-success" element={
              <ProtectedRoute allowedRoles={['user']}>
                <BookingSuccess />
              </ProtectedRoute>
            } />
            
            {/* Doctor-Only Routes */}
            <Route path="/doctor-dashboard" element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorDashboard />
              </ProtectedRoute>
            } />
            
            {/* Admin-Only Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            
            {/* Supervisor-Only Routes */}
            <Route path="/supervisor-login" element={<SupervisorLogin />} />
            <Route path="/supervisor-dashboard" element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <SupervisorDashboard />
              </ProtectedRoute>
            } />
            
            {/* Shared Routes (Both Users and Doctors) */}
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['user', 'doctor']}>
                <Profile />
              </ProtectedRoute>
            } />
          </Routes>
        </Suspense>
      </main>
      {!isAdminOrSupervisorPage && <Footer />}
      {!isAdminOrSupervisorPage && (
        <Suspense fallback={null}>
          {/* <InstantCheckupButton /> - HIDDEN FOR NOW */}
        </Suspense>
      )}
      
      {/* Terms & Conditions Modal - REMOVED */}
      {/* <Suspense fallback={null}>
        <TermsModal isOpen={showTerms} onAccept={handleAcceptTerms} />
      </Suspense> */}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <ReviewProvider>
        <NotificationProvider>
          <Router>
            <ErrorBoundary>
              <AppContent />
            </ErrorBoundary>
          </Router>
        </NotificationProvider>
      </ReviewProvider>
    </AuthProvider>
  );
}

export default App;
