import React, { useState, useEffect } from 'react';
import { Bell, Send, Users, User, X, CheckCircle, AlertCircle, Search } from 'lucide-react';
import { sendNotificationToAll, sendNotificationToUsers, getAllNotifications } from '../api/notifications';
import { getAllUsers, searchUsers } from '../api/users';
import { useTranslation } from 'react-i18next';
import Toast from './Toast';

const AdminNotifications = () => {
  const { t } = useTranslation();
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendMode, setSendMode] = useState('all'); // 'all' or 'specific'
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    userIds: []
  });
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [toast, setToast] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadUsers();
    loadNotifications();
  }, []);

  const loadUsers = async (searchTerm = '') => {
    try {
      setLoadingUsers(true);
      const response = await getAllUsers(searchTerm);
      setUsers(response.data?.users || []);
    } catch (error) {
      console.error('Error loading users:', error);
      setToast({
        message: t('failedToLoadUsers', { defaultValue: 'Failed to load users' }),
        type: 'error'
      });
    } finally {
      setLoadingUsers(false);
    }
  };

  // Search users with debounce
  useEffect(() => {
    if (sendMode !== 'specific') return;
    
    const timeoutId = setTimeout(() => {
      if (searchQuery.trim().length > 0) {
        handleSearch(searchQuery.trim());
      } else {
        // Load all users if search is empty
        loadUsers();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery, sendMode]);

  const handleSearch = async (query) => {
    if (!query || query.trim().length === 0) {
      loadUsers();
      return;
    }

    try {
      setSearching(true);
      const response = await searchUsers(query);
      setUsers(response.data?.users || []);
    } catch (error) {
      console.error('Error searching users:', error);
      setToast({
        message: t('failedToSearchUsers', { defaultValue: 'Failed to search users' }),
        type: 'error'
      });
    } finally {
      setSearching(false);
    }
  };

  const loadNotifications = async () => {
    try {
      setLoadingNotifications(true);
      const response = await getAllNotifications({ limit: 50 });
      setNotifications(response.data?.notifications || []);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const handleSendToAll = async () => {
    if (!formData.title || !formData.message) {
      setToast({
        message: t('pleaseFillAllFields', { defaultValue: 'Please fill all fields' }),
        type: 'error'
      });
      return;
    }

    try {
      setLoading(true);
      console.log('📝 Sending notification to all users...');
      
      const response = await sendNotificationToAll({
        title: formData.title,
        message: formData.message,
        type: 'admin_message'
      });
      
      console.log('✅ Notification sent successfully:', response.data);
      
      setToast({
        message: t('notificationSentToAllUsers', { 
          defaultValue: 'Notification sent to all users',
          count: response.data?.count || 0
        }),
        type: 'success'
      });
      
      setShowSendModal(false);
      setFormData({ title: '', message: '', userIds: [] });
      setSearchQuery('');
      loadNotifications();
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      console.error('Error response:', error.response?.data);
      setToast({
        message: error.response?.data?.error || error.response?.data?.details || t('failedToSendNotification', { defaultValue: 'Failed to send notification' }),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendToSpecific = async () => {
    if (!formData.title || !formData.message) {
      setToast({
        message: t('pleaseFillAllFields', { defaultValue: 'Please fill all fields' }),
        type: 'error'
      });
      return;
    }

    if (selectedUsers.length === 0) {
      setToast({
        message: t('pleaseSelectAtLeastOneUser', { defaultValue: 'Please select at least one user' }),
        type: 'error'
      });
      return;
    }

    try {
      setLoading(true);
      // Convert userIds to strings to ensure proper format
      const userIds = selectedUsers.map(u => String(u._id));
      console.log('📝 Sending notification to users:', userIds);
      
      const response = await sendNotificationToUsers({
        title: formData.title,
        message: formData.message,
        userIds: userIds,
        type: 'admin_message'
      });
      
      console.log('✅ Notification sent successfully:', response.data);
      
      setToast({
        message: t('notificationSentToUsers', { 
          defaultValue: 'Notification sent to selected users',
          count: response.data?.count || 0
        }),
        type: 'success'
      });
      
      setShowSendModal(false);
      setFormData({ title: '', message: '', userIds: [] });
      setSelectedUsers([]);
      setSearchQuery('');
      loadNotifications();
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      console.error('Error response:', error.response?.data);
      setToast({
        message: error.response?.data?.error || error.response?.data?.details || t('failedToSendNotification', { defaultValue: 'Failed to send notification' }),
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleUserSelection = (user) => {
    setSelectedUsers(prev => {
      const exists = prev.find(u => u._id === user._id);
      if (exists) {
        return prev.filter(u => u._id !== user._id);
      } else {
        return [...prev, user];
      }
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Bell className="w-6 h-6 text-[#135052]" />
            <h2 className="text-2xl font-bold text-gray-900">
              {t('notificationsManagement', { defaultValue: 'Notifications Management' })}
            </h2>
          </div>
          <button
            onClick={() => setShowSendModal(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
          >
            <Send className="w-4 h-4" />
            <span>{t('sendNotification', { defaultValue: 'Send Notification' })}</span>
          </button>
        </div>

        {/* Send Notification Modal */}
        {showSendModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-900">
                    {t('sendNotification', { defaultValue: 'Send Notification' })}
                  </h3>
                  <button
                    onClick={() => {
                      setShowSendModal(false);
                      setFormData({ title: '', message: '', userIds: [] });
                      setSelectedUsers([]);
                      setSearchQuery('');
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Send Mode Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('sendTo', { defaultValue: 'Send to' })}
                  </label>
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setSendMode('all')}
                      className={`flex-1 flex items-center justify-center space-x-2 p-3 rounded-lg border-2 transition-all ${
                        sendMode === 'all'
                          ? 'border-[#135052] bg-[#ACC7C1]/10'
                          : 'border-gray-200 hover:border-[#ACC7C1]'
                      }`}
                    >
                      <Users className="w-5 h-5" />
                      <span>{t('allUsers', { defaultValue: 'All Users' })}</span>
                    </button>
                    <button
                      onClick={() => setSendMode('specific')}
                      className={`flex-1 flex items-center justify-center space-x-2 p-3 rounded-lg border-2 transition-all ${
                        sendMode === 'specific'
                          ? 'border-[#135052] bg-[#ACC7C1]/10'
                          : 'border-gray-200 hover:border-[#ACC7C1]'
                      }`}
                    >
                      <User className="w-5 h-5" />
                      <span>{t('specificUsers', { defaultValue: 'Specific Users' })}</span>
                    </button>
                  </div>
                </div>

                {/* User Selection (for specific mode) */}
                {sendMode === 'specific' && (
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('selectUsers', { defaultValue: 'Select Users' })} ({selectedUsers.length} {t('selected', { defaultValue: 'selected' })})
                    </label>
                    
                    {/* Search Input */}
                    <div className="mb-3 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('searchUsersPlaceholder', { defaultValue: 'Search by name, email, phone, or ID...' })}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent"
                      />
                      {searching && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#135052]"></div>
                        </div>
                      )}
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4 max-h-60 overflow-y-auto">
                      {loadingUsers ? (
                        <div className="text-center py-4">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#135052] mx-auto"></div>
                        </div>
                      ) : users.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">
                          {searchQuery.trim().length > 0 
                            ? t('noUsersFoundForSearch', { defaultValue: 'No users found matching your search' })
                            : t('noUsersFound', { defaultValue: 'No users found' })
                          }
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {users.map((user) => {
                            const isSelected = selectedUsers.find(u => u._id === user._id);
                            return (
                              <button
                                key={user._id}
                                onClick={() => toggleUserSelection(user)}
                                className={`w-full text-left p-3 rounded-lg transition-all ${
                                  isSelected
                                    ? 'bg-[#135052] text-white'
                                    : 'bg-gray-50 hover:bg-gray-100'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2">
                                      <span className="font-medium">{user.name || 'No name'}</span>
                                      {user.publicId && (
                                        <span className={`text-xs px-2 py-0.5 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                          {user.publicId}
                                        </span>
                                      )}
                                    </div>
                                    <div className={`text-sm mt-1 ${isSelected ? 'text-white/80' : 'text-gray-500'}`}>
                                      {user.email && <div>{user.email}</div>}
                                      {user.phone && <div>{user.phone}</div>}
                                    </div>
                                  </div>
                                  {isSelected && <CheckCircle className="w-5 h-5 flex-shrink-0 ml-2" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('title', { defaultValue: 'Title' })} *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent"
                      placeholder={t('notificationTitle', { defaultValue: 'Enter notification title' })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {t('message', { defaultValue: 'Message' })} *
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent"
                      placeholder={t('notificationMessage', { defaultValue: 'Enter notification message' })}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setShowSendModal(false);
                      setFormData({ title: '', message: '', userIds: [] });
                      setSelectedUsers([]);
                    }}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    {t('cancel', { defaultValue: 'Cancel' })}
                  </button>
                  <button
                    onClick={sendMode === 'all' ? handleSendToAll : handleSendToSpecific}
                    disabled={loading}
                    className="px-4 py-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>{t('sending', { defaultValue: 'Sending...' })}</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <Send className="w-4 h-4" />
                        <span>{t('send', { defaultValue: 'Send' })}</span>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recent Notifications */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          {t('recentNotifications', { defaultValue: 'Recent Notifications' })}
        </h3>
        {loadingNotifications ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#135052] mx-auto"></div>
          </div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-8">
            <Bell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">{t('noNotificationsSent', { defaultValue: 'No notifications sent yet' })}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.slice(0, 20).map((notification) => (
              <div
                key={notification._id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      {notification.type === 'admin_message' && (
                        <AlertCircle className="w-4 h-4 text-blue-500" />
                      )}
                      <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-400">
                      <span>
                        {notification.userId?.name ? (
                          <>To: {notification.userId.name}</>
                        ) : (
                          <>To: {t('allUsers', { defaultValue: 'All Users' })}</>
                        )}
                      </span>
                      <span>{formatDate(notification.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminNotifications;

