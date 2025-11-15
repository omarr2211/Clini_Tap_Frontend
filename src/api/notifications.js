import api from './axios';

// Get all notifications for the authenticated user
export const getUserNotifications = (unreadOnly = false) => 
  api.get('/notifications/user', { params: { unreadOnly } });

// Get unread notification count
export const getUnreadCount = () => api.get('/notifications/user/unread-count');

// Mark notification as read
export const markAsRead = (notificationId) => 
  api.put(`/notifications/${notificationId}/read`);

// Mark all notifications as read
export const markAllAsRead = () => api.put('/notifications/user/mark-all-read');

// Delete a notification
export const deleteNotification = (notificationId) => 
  api.delete(`/notifications/${notificationId}`);

// ============ ADMIN FUNCTIONS ============

// Send notification to all users
export const sendNotificationToAll = (data) => 
  api.post('/notifications/admin/send-to-all', data);

// Send notification to specific users
export const sendNotificationToUsers = (data) => 
  api.post('/notifications/admin/send-to-users', data);

// Get all notifications (admin view)
export const getAllNotifications = (params = {}) => 
  api.get('/notifications/admin/all', { params });

