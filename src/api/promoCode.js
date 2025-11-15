import api from './axios';

// Get promo codes for a specific user
export const getUserPromoCodes = async (userId) => {
  try {
    if (!userId) {
      console.warn('No userId provided to getUserPromoCodes');
      return { promoCodes: [] };
    }
    const response = await api.get(`/promocodes/user/${userId}`);
    return response.data;
  } catch (error) {
    // Silently handle authentication errors
    if (error.response?.status === 403 || error.response?.status === 404) {
      console.warn('User not authenticated or no promo codes found');
      return { promoCodes: [] };
    }
    console.error('Error fetching user promo codes:', error);
    throw error;
  }
};

// Claim a promo code (mark as active)
export const claimPromoCode = async (promoCodeId) => {
  try {
    const response = await api.post(`/promocodes/${promoCodeId}/claim`);
    return response.data;
  } catch (error) {
    console.error('Error claiming promo code:', error);
    throw error;
  }
};

// Use a promo code on a booking
export const usePromoCode = async (code, bookingId) => {
  try {
    const response = await api.post('/promocodes/use', {
      code,
      bookingId
    });
    return response.data;
  } catch (error) {
    console.error('Error using promo code:', error);
    throw error;
  }
};

// Get all promo codes (admin only)
