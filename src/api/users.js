import api from './axios';

// Get all users (admin only)
export const getAllUsers = async (searchQuery = '') => {
  console.log('🔍 Calling getAllUsers...', searchQuery);
  try {
    const params = searchQuery ? { search: searchQuery } : {};
    const response = await api.get('/users/admin/all', { params });
    console.log('✅ getAllUsers response:', response.data);
    return response;
  } catch (error) {
    console.error('❌ getAllUsers error:', error);
    throw error;
  }
};

// Search users (admin only)
export const searchUsers = async (searchQuery) => {
  console.log('🔍 Searching users...', searchQuery);
  try {
    const response = await api.get('/users/admin/search', { params: { q: searchQuery } });
    console.log('✅ searchUsers response:', response.data);
    return response;
  } catch (error) {
    console.error('❌ searchUsers error:', error);
    throw error;
  }
};

// Get user by ID

// Delete user
export const deleteUser = async (id) => {
  console.log('🔍 Calling deleteUser...', id);
  try {
    const response = await fetch(`http://localhost:5000/api/admin/users/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('✅ deleteUser response:', data);
    return { data };
  } catch (error) {
    console.error('❌ deleteUser error:', error);
    throw error;
  }
};

// Get user statistics

// Payment methods (current user)
export const addPaymentMethod = (data) => api.post('/users/me/payment-methods', data);
export const getPaymentMethods = () => api.get('/users/me/payment-methods');
export const deletePaymentMethod = (id) => api.delete(`/users/me/payment-methods/${id}`);
export const setDefaultPaymentMethod = (id) => api.post(`/users/me/payment-methods/${id}/default`);

// Check if user can be deleted
export const canDeleteUser = async (id) => {
  console.log('🔍 Checking if user can be deleted...', id);
  try {
    const response = await fetch(`http://localhost:5000/api/admin/users/${id}/can-delete`);
    const data = await response.json();
    console.log('✅ canDeleteUser response:', data);
    return { data };
  } catch (error) {
    console.error('❌ canDeleteUser error:', error);
    throw error;
  }
};

// Freeze user account
export const freezeUser = async (id) => {
  console.log('🔍 Freezing user account...', id);
  try {
    const response = await fetch(`http://localhost:5000/api/admin/users/${id}/freeze`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('✅ freezeUser response:', data);
    return { data };
  } catch (error) {
    console.error('❌ freezeUser error:', error);
    throw error;
  }
};

export const saveDraft = (key, data) => api.post('/users/me/drafts', { key, data });
export const getDraft = (key) => api.get(`/users/me/drafts/${encodeURIComponent(key)}`);