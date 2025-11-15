import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle, XCircle, AlertCircle, ExternalLink, Trash2, CheckCheck } from 'lucide-react';
import { getUserNotifications, markAsRead, markAllAsRead, deleteNotification, getUnreadCount } from '../api/notifications';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const UserNotifications = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    loadNotifications();
    loadUnreadCount();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      loadNotifications();
      loadUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      console.log('📬 Loading notifications...');
      const response = await getUserNotifications(false);
      console.log('📬 Notifications response:', response);
      console.log('📬 Notifications data:', response.data);
      setNotifications(response.data || []);
    } catch (error) {
      console.error('❌ Error loading notifications:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error message:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadUnreadCount = async () => {
    try {
      console.log('📊 Loading unread count...');
      const response = await getUnreadCount();
      console.log('📊 Unread count response:', response);
      setUnreadCount(response.data?.count || 0);
    } catch (error) {
      console.error('❌ Error loading unread count:', error);
      console.error('Error response:', error.response?.data);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    if (processingId) return;
    try {
      setProcessingId(notificationId);
      await markAsRead(notificationId);
      setNotifications(prev => 
        prev.map(n => n._id === notificationId ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (processingId) return;
    try {
      setProcessingId('all');
      await markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all as read:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (notificationId) => {
    if (processingId) return;
    try {
      setProcessingId(notificationId);
      await deleteNotification(notificationId);
      setNotifications(prev => prev.filter(n => n._id !== notificationId));
      // Update unread count if deleted notification was unread
      const deleted = notifications.find(n => n._id === notificationId);
      if (deleted && !deleted.isRead) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error deleting notification:', error);
    } finally {
      setProcessingId(null);
    }
  };

  const handleNotificationClick = (notification) => {
    // Mark as read if unread
    if (!notification.isRead) {
      handleMarkAsRead(notification._id);
    }

    // Navigate based on notification type
    if (notification.type === 'booking_accepted' && notification.paymentLink) {
      window.location.href = notification.paymentLink;
    } else if (notification.bookingId) {
      navigate(`/dashboard?bookingId=${notification.bookingId}`);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'booking_accepted':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'booking_rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'admin_message':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
      case 'payment_link':
        return <ExternalLink className="w-5 h-5 text-purple-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t('justNow', { defaultValue: 'Just now' });
    if (diffMins < 60) return `${diffMins} ${t('minutesAgo', { defaultValue: 'minutes ago' })}`;
    if (diffHours < 24) return `${diffHours} ${t('hoursAgo', { defaultValue: 'hours ago' })}`;
    if (diffDays < 7) return `${diffDays} ${t('daysAgo', { defaultValue: 'days ago' })}`;
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="p-6 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#135052] mx-auto mb-4"></div>
        <p className="text-gray-600">{t('loadingNotifications', { defaultValue: 'Loading notifications...' })}</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <Bell className="w-6 h-6 text-[#135052]" />
          <h2 className="text-xl font-bold text-gray-900">
            {t('notifications', { defaultValue: 'Notifications' })}
          </h2>
          {unreadCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {notifications.length > 0 && unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            disabled={processingId === 'all'}
            className="flex items-center space-x-2 text-sm text-[#135052] hover:text-[#0d3d3f] disabled:opacity-50"
          >
            <CheckCheck className="w-4 h-4" />
            <span>{t('markAllAsRead', { defaultValue: 'Mark all as read' })}</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">{t('noNotifications', { defaultValue: 'No notifications yet' })}</p>
          <p className="text-gray-400 text-sm mt-2">{t('notificationsWillAppearHere', { defaultValue: 'You\'ll see notifications here when you receive them' })}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification._id}
              className={`bg-white rounded-lg border-2 p-4 transition-all cursor-pointer hover:shadow-md ${
                notification.isRead 
                  ? 'border-gray-200' 
                  : 'border-[#135052] bg-[#ACC7C1]/5'
              }`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  {getNotificationIcon(notification.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className={`font-semibold text-sm mb-1 ${
                        notification.isRead ? 'text-gray-700' : 'text-gray-900'
                      }`}>
                        {notification.title}
                      </h3>
                      <p className={`text-sm mb-2 ${
                        notification.isRead ? 'text-gray-500' : 'text-gray-700'
                      }`}>
                        {notification.message}
                      </p>
                      {notification.type === 'booking_accepted' && notification.paymentLink && (
                        <div className="mt-2">
                          <a
                            href={notification.paymentLink}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center space-x-1 text-sm text-[#135052] hover:text-[#0d3d3f] font-medium"
                          >
                            <span>{t('proceedToPayment', { defaultValue: 'Proceed to Payment' })}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2 ml-2">
                      {!notification.isRead && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMarkAsRead(notification._id);
                          }}
                          disabled={processingId === notification._id}
                          className="p-1 text-gray-400 hover:text-[#135052] disabled:opacity-50"
                          title={t('markAsRead', { defaultValue: 'Mark as read' })}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(notification._id);
                        }}
                        disabled={processingId === notification._id}
                        className="p-1 text-gray-400 hover:text-red-500 disabled:opacity-50"
                        title={t('delete', { defaultValue: 'Delete' })}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserNotifications;

