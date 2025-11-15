import api from './axios';

export const createReview = (data) => api.post('/reviews', data);
export const getReviews = () => api.get('/reviews');
