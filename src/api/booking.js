import api from './axios';

// Create a new booking
export const createBooking = (bookingData) => api.post('/bookings', bookingData);

// Get user's pending requests
export const getUserRequests = () => api.get('/bookings/user/requests');

// Get bookings for the authenticated user (doctor or patient)
// Get doctor bookings
export const getDoctorBookings = () => api.get('/bookings/doctor');

// Get all bookings (admin only)
export const getAllBookings = async () => {
  console.log('🔍 Calling getAllBookings...');
  try {
    const response = await api.get('/admin/bookings', { params: { t: Date.now() } });
    console.log('✅ getAllBookings response:', response.data);
    return response;
  } catch (error) {
    console.error('❌ getAllBookings error:', error.response?.data || error.message);
    throw error;
  }
};

// Get doctor statistics
export const getDoctorStats = () => api.get('/bookings/doctor/stats');

// Get booking statistics
