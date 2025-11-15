import axios from './axios';


// Get user wallet balance directly (for user dashboard)
export const getUserWalletDirect = async (userId) => {
  try {
    const response = await fetch(`http://localhost:5000/api/users/${userId}/wallet`);
    if (!response.ok) {
      throw new Error('Failed to fetch user wallet');
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

// Get wallet transactions

// Top up wallet
export const topUpWallet = async (amount, paymentMethod) => {
  try {
    const response = await axios.post('/wallet/topup', { amount, paymentMethod });
    return response.data;
  } catch (error) {
    throw error;
  }
};

// Admin functions (direct API calls)
export const getAllWallets = async () => {
  try {
    const response = await fetch('http://localhost:5000/api/admin/wallets');
    if (!response.ok) {
      throw new Error('Failed to fetch wallets');
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const updateUserWallet = async (userId, amount, description) => {
  try {
    // Ensure amount is a number
    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount)) {
      throw new Error('Invalid amount provided');
    }

    const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/wallet`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
        amount: numericAmount, 
        description: description 
      }),
    });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Wallet update error:', error);
    throw error;
  }
};

export const cancelBooking = async (bookingId) => {
  try {
    const response = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error('Failed to cancel booking');
    }
    return await response.json();
  } catch (error) {
    throw error;
  }
};

export const createBooking = async (bookingData) => {
  try {
    const response = await axios.post('/bookings', bookingData);
    return response.data;
  } catch (error) {
    throw error;
  }
};
