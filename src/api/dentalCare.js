import axios from './axios';


// Create a new dental care request (Uber-like system)
export const createDentalCareRequest = async (requestData) => {
  try {
    const response = await axios.post('/dental-care/create', requestData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get user's dental care requests
export const getUserDentalRequests = async () => {
  try {
    const response = await axios.get('/dental-care/user-requests');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get dental care request details
export const getDentalRequestDetails = async (requestId) => {
  try {
    const response = await axios.get(`/dental-care/request/${requestId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Cancel a dental care request
export const cancelDentalRequest = async (requestId) => {
  try {
    const response = await axios.delete(`/dental-care/request/${requestId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get timer status for a dental care request
export const getDentalRequestTimer = async (requestId) => {
  try {
    const response = await axios.get(`/dental-care/request/${requestId}/timer`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Doctor: Get all pending dental care requests
export const getPendingDentalRequests = async () => {
  try {
    const response = await axios.get('http://localhost:5000/api/admin/dental-requests');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Doctor: Accept a dental care request
export const acceptDentalRequest = async (requestId) => {
  try {
    const response = await axios.post(`/dental-care/request/${requestId}/accept`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};
