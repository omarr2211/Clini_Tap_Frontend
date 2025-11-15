import api from './axios';

/**
 * Initiate Paymob payment for a booking
 * @param {string} bookingId - The booking ID
 * @param {string} paymentType - 'card' or 'mobile' (default: 'card')
 * @returns {Promise} API response with payment URL
 */
export const initiatePaymobPayment = (bookingId, paymentType = 'card') => {
  return api.post('/payments/paymob/initiate', { bookingId, paymentType });
};

/**
 * Check payment status for a booking
 * @param {string} bookingId - The booking ID
 * @returns {Promise} API response with payment status
 */
export const checkPaymentStatus = (bookingId) => {
  return api.get(`/payments/paymob/status/${bookingId}`);
};

