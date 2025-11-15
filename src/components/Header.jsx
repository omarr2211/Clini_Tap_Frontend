import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Phone, Calendar, Shield, Globe, ChevronDown, Bell, CheckCircle, XCircle, AlertCircle } from '../utils/icons';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import Sidebar from './Sidebar';
import Logo from './Logo';
import ConfirmationModal from './ConfirmationModal';
import { getUnreadCount, getUserNotifications, markAsRead } from '../api/notifications';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { user, logout } = useAuth();
  const { i18n, t } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const location = useLocation();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const notificationsRef = useRef(null);

  // Note: Do NOT early-return before hooks; hide header via conditional rendering below

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
    setIsUserMenuOpen(false);
    setShowLogoutConfirm(false);
  };

  const isActive = (path) => location.pathname === path;

  const handleNotificationClick = async (notification) => {
    // Mark as read if unread
    if (!notification.isRead) {
      try {
        await markAsRead(notification._id);
        setNotifications(prev => 
          prev.map(n => n._id === notification._id ? { ...n, isRead: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }

    // Navigate based on notification type
    if (notification.type === 'booking_accepted' && notification.paymentLink) {
      window.location.href = notification.paymentLink;
    } else if (notification.bookingId) {
      navigate(`/dashboard?tab=notifications`);
    }
    setIsNotificationsOpen(false);
  };

  const formatNotificationDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return t('justNow', { defaultValue: 'Just now' });
    if (diffMins < 60) return `${diffMins} ${t('minutesAgo', { defaultValue: 'm' })}`;
    if (diffHours < 24) return `${diffHours} ${t('hoursAgo', { defaultValue: 'h' })}`;
    if (diffDays < 7) return `${diffDays} ${t('daysAgo', { defaultValue: 'd' })}`;
    return date.toLocaleDateString();
  };

  // Close user dropdown when clicking outside
  useEffect(() => {
    if (!isUserMenuOpen) return;
    
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsUserMenuOpen(false);
      }
    };
    
    // Add event listeners with a delay to prevent immediate closure
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside, { passive: true });
      document.addEventListener('keydown', handleEscape);
    }, 100);
    
    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isUserMenuOpen]);

  // Load unread notification count
  useEffect(() => {
    if (!user || user.role === 'admin' || user.role === 'supervisor') return;

    const loadUnreadCount = async () => {
      try {
        const response = await getUnreadCount();
        setUnreadCount(response.data?.count || 0);
      } catch (error) {
        console.error('Error loading unread count:', error);
      }
    };

    loadUnreadCount();
    
    // Poll for updates every 30 seconds
    const interval = setInterval(loadUnreadCount, 30000);
    
    return () => clearInterval(interval);
  }, [user]);

  // Load notifications when dropdown opens
  useEffect(() => {
    if (!isNotificationsOpen || !user || user.role === 'admin' || user.role === 'supervisor') return;

    const loadNotifications = async () => {
      try {
        setLoadingNotifications(true);
        const response = await getUserNotifications(false);
        console.log('📬 Notifications loaded:', response.data?.length || 0);
        setNotifications(response.data?.slice(0, 5) || []); // Show only latest 5
        
        // Also refresh unread count
        try {
          const countResponse = await getUnreadCount();
          setUnreadCount(countResponse.data?.count || 0);
        } catch (countError) {
          console.error('Error refreshing unread count:', countError);
        }
      } catch (error) {
        console.error('Error loading notifications:', error);
        console.error('Error details:', error.response?.data || error.message);
      } finally {
        setLoadingNotifications(false);
      }
    };

    loadNotifications();
  }, [isNotificationsOpen, user]);

  // Close notifications dropdown when clicking outside
  useEffect(() => {
    if (!isNotificationsOpen) return;
    
    const handleClickOutside = (event) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };
    
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsNotificationsOpen(false);
      }
    };
    
    const timeoutId = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside, { passive: true });
      document.addEventListener('keydown', handleEscape);
    }, 100);
    
    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isNotificationsOpen]);

  if (location.pathname === '/admin') {
    return null;
  }

  return (
    <>
      {location.pathname !== '/doctor-dashboard' && location.pathname !== '/supervisor-dashboard' && (
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      )}
      <header className="bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-100/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
          {/* Left Side - Menu Button and Logo */}
          <div className="flex items-center">
            {/* Hamburger Menu Button - Hidden on doctor and supervisor dashboards */}
            {location.pathname !== '/doctor-dashboard' && location.pathname !== '/supervisor-dashboard' && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 sm:p-2 text-gray-700 hover:text-[#135052] hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 rounded-xl transition-all duration-300 mr-2 sm:mr-3 group"
              >
                <Menu className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-110 transition-transform duration-300" />
              </button>
            )}

                                {/* Logo */}
                    {(location.pathname === '/doctor-dashboard' || location.pathname === '/supervisor-dashboard') ? (
                      <div className="flex items-center space-x-1.5 sm:space-x-2 group cursor-default">
                        <div className="p-1 sm:p-1.5 rounded-lg sm:rounded-xl shadow-lg transition-all duration-300">
                          <Logo size="default" showText={false} />
                        </div>
                        <span className="text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-[#135052] to-[#135052]/80 bg-clip-text text-transparent transition-all duration-300">{t('websiteName')}</span>
                      </div>
                    ) : (
                      <Link to="/" className="flex items-center space-x-1.5 sm:space-x-2 group">
                        <div className="p-1 sm:p-1.5 rounded-lg sm:rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                          <Logo size="default" showText={false} />
                        </div>
                        <span className="text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-[#135052] to-[#135052]/80 bg-clip-text text-transparent group-hover:from-[#135052] group-hover:to-[#ACC7C1] transition-all duration-300">{t('websiteName')}</span>
                      </Link>
                    )}
          </div>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center space-x-1">
            {/* Language Switcher - Hidden for supervisor dashboard */}
            {location.pathname !== '/supervisor-dashboard' && (
              <button 
                onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en')}
                className={`flex items-center ${isRTL ? 'space-x-reverse space-x-1' : 'space-x-1'} text-gray-700 hover:text-[#135052] transition-all duration-300 p-2 rounded-lg hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 min-h-[44px] min-w-[44px] touch-manipulation`}
                title={i18n.language === 'en' ? t('switchToArabic') : t('switchToEnglish')}
              >
                <Globe className="w-4 h-4" />
                <span className="text-xs font-medium">
                  {i18n.language === 'en' ? t('english') : t('arabic')}
                </span>
              </button>
            )}

            {/* Notifications Button - Only for logged-in users (not admin/supervisor) */}
            {user && user.role !== 'admin' && user.role !== 'supervisor' && (
              <div className="relative" ref={notificationsRef}>
                <button
                  onMouseEnter={() => setIsNotificationsOpen(true)}
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 text-gray-700 hover:text-[#135052] transition-all duration-300 rounded-lg hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 min-h-[44px] min-w-[44px] touch-manipulation flex items-center justify-center"
                  title={t('notifications', { defaultValue: 'Notifications' })}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {isNotificationsOpen && (
                  <div 
                    className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-200 z-[9999] max-h-[500px] overflow-hidden flex flex-col`}
                    onMouseLeave={() => setIsNotificationsOpen(false)}
                  >
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        {t('notifications', { defaultValue: 'Notifications' })}
                      </h3>
                      {notifications.length > 0 && (
                        <Link
                          to="/dashboard?tab=notifications"
                          onClick={() => setIsNotificationsOpen(false)}
                          className="text-sm text-[#135052] hover:text-[#0f3d42] font-medium"
                        >
                          {t('viewAll', { defaultValue: 'View All' })}
                        </Link>
                      )}
                    </div>

                    {/* Notifications List */}
                    <div className="overflow-y-auto flex-1">
                      {loadingNotifications ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#135052] mx-auto mb-2"></div>
                          <p className="text-sm text-gray-500">{t('loadingNotifications', { defaultValue: 'Loading...' })}</p>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p className="text-sm text-gray-500">{t('noNotifications', { defaultValue: 'No notifications' })}</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          {notifications.map((notification) => (
                            <button
                              key={notification._id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                                !notification.isRead ? 'bg-[#ACC7C1]/5' : ''
                              }`}
                            >
                              <div className="flex items-start space-x-3">
                                <div className={`flex-shrink-0 mt-1 ${
                                  notification.type === 'booking_accepted' ? 'text-green-500' :
                                  notification.type === 'booking_rejected' ? 'text-red-500' :
                                  'text-blue-500'
                                }`}>
                                  {notification.type === 'booking_accepted' ? (
                                    <CheckCircle className="w-5 h-5" />
                                  ) : notification.type === 'booking_rejected' ? (
                                    <XCircle className="w-5 h-5" />
                                  ) : (
                                    <AlertCircle className="w-5 h-5" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-medium mb-1 ${
                                    !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                                  }`}>
                                    {notification.title}
                                  </p>
                                  <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-400">
                                    {formatNotificationDate(notification.createdAt)}
                                  </p>
                                </div>
                                {!notification.isRead && (
                                  <div className="flex-shrink-0 w-2 h-2 bg-[#135052] rounded-full mt-2"></div>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Actions Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center space-x-1 text-gray-700 hover:text-[#135052] transition-all duration-300 p-2 rounded-lg hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 min-h-[44px] min-w-[44px] touch-manipulation"
              >
                {user ? (
                  <>
                    <div className="w-6 h-6 bg-gradient-to-r from-[#135052] to-[#ACC7C1] rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {user?.name?.charAt(0) || user?.fullName?.charAt(0) || user?.username?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </div>
                    <ChevronDown className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <User className="w-5 h-5" />
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </button>
              
              {/* Mobile Dropdown Menu */}
              {isUserMenuOpen && (
                <div 
                  className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-2 w-56 sm:w-48 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-[9999] max-w-[calc(100vw-2rem)] transform transition-all duration-200 ease-out`}
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => e.stopPropagation()}
                >
                  {user ? (
                    <>
                      {/* Profile - Only show for non-admin and non-supervisor users */}
                      {user.role !== 'admin' && user.role !== 'supervisor' && (
                        <Link 
                          to="/profile" 
                          onClick={() => {
                            setIsUserMenuOpen(false);
                          }}
                          className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 transition-all duration-300 rounded-lg mx-2 min-h-[48px] touch-manipulation"
                        >
                          <User className="w-5 h-5 mr-3" />
                          {t('profile')}
                        </Link>
                      )}
                      
                      {/* Only show divider if Profile is shown */}
                      {user.role !== 'admin' && user.role !== 'supervisor' && (
                        <div className="border-t border-gray-100 my-2"></div>
                      )}
                      
                      {/* Logout */}
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          handleLogout();
                          setIsUserMenuOpen(false);
                        }}
                        onTouchEnd={(e) => {
                          e.preventDefault();
                          handleLogout();
                          setIsUserMenuOpen(false);
                        }}
                        className="flex items-center w-full px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 transition-all duration-300 rounded-lg mx-2 min-h-[48px] touch-manipulation"
                      >
                        <LogOut className="w-5 h-5 mr-3" />
                        {t('logout')}
                      </button>
                    </>
                  ) : (
                    <>
                      {/* Login */}
                      <Link 
                        to="/login" 
                        onClick={(e) => {
                          e.preventDefault();
                          setIsUserMenuOpen(false);
                          setTimeout(() => {
                            navigate('/login');
                          }, 0);
                        }}
                        onTouchEnd={(e) => {
                          e.preventDefault();
                          setIsUserMenuOpen(false);
                          setTimeout(() => {
                            navigate('/login');
                          }, 0);
                        }}
                        className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 transition-all duration-300 rounded-lg mx-2 min-h-[48px] touch-manipulation"
                      >
                        <User className="w-5 h-5 mr-3" />
                        {t('login')}
                      </Link>

                    {/* CliniTap For Doctors */}
                    <Link 
                      to="/doctor-login" 
                      onClick={(e) => {
                        e.preventDefault();
                        setIsUserMenuOpen(false);
                        setTimeout(() => {
                          navigate('/doctor-login');
                        }, 0);
                      }}
                      onTouchEnd={(e) => {
                        e.preventDefault();
                        setIsUserMenuOpen(false);
                        setTimeout(() => {
                          navigate('/doctor-login');
                        }, 0);
                      }}
                      className="flex items-center px-4 py-3 text-sm text-[#135052] hover:text-[#0f3d42] hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 transition-all duration-300 rounded-lg mx-2 min-h-[48px] touch-manipulation"
                    >
                      <Shield className="w-5 h-5 mr-3" />
                      CliniTap For Doctors
                    </Link>
                      
                      {/* Sign Up */}
                      <Link 
                        to="/signup" 
                        onClick={(e) => {
                          e.preventDefault();
                          setIsUserMenuOpen(false);
                          setTimeout(() => {
                            navigate('/signup');
                          }, 0);
                        }}
                        onTouchEnd={(e) => {
                          e.preventDefault();
                          setIsUserMenuOpen(false);
                          setTimeout(() => {
                            navigate('/signup');
                          }, 0);
                        }}
                        className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 transition-all duration-300 rounded-lg mx-2 min-h-[48px] touch-manipulation"
                      >
                        <User className="w-5 h-5 mr-3" />
                        {t('signUp')}
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Desktop Actions */}
          <div className={`hidden md:flex items-center ${isRTL ? 'space-x-reverse space-x-3 lg:space-x-4' : 'space-x-3 lg:space-x-4'}`}>
            {/* Language Switcher - Hidden for supervisor dashboard */}
            {location.pathname !== '/supervisor-dashboard' && (
              <div className="relative group">
                <button 
                  onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'ar' : 'en')}
                  className={`flex items-center ${isRTL ? 'space-x-reverse space-x-2' : 'space-x-2'} text-gray-700 hover:text-[#135052] transition-all duration-300 p-2 rounded-xl hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20`}
                  title={i18n.language === 'en' ? t('switchToArabic') : t('switchToEnglish')}
                >
                  <Globe className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-sm font-medium">
                    {i18n.language === 'en' ? t('english') : t('arabic')}
                  </span>
                </button>
              </div>
            )}

            {/* Notifications Button - Only for logged-in users (not admin/supervisor) */}
            {user && user.role !== 'admin' && user.role !== 'supervisor' && (
              <div className="relative" ref={notificationsRef}>
                <button
                  onMouseEnter={() => setIsNotificationsOpen(true)}
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 text-gray-700 hover:text-[#135052] transition-all duration-300 rounded-xl hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20"
                  title={t('notifications', { defaultValue: 'Notifications' })}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {isNotificationsOpen && (
                  <div 
                    className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-200 z-[9999] max-h-[500px] overflow-hidden flex flex-col`}
                    onMouseLeave={() => setIsNotificationsOpen(false)}
                  >
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900">
                        {t('notifications', { defaultValue: 'Notifications' })}
                      </h3>
                      {notifications.length > 0 && (
                        <Link
                          to="/dashboard?tab=notifications"
                          onClick={() => setIsNotificationsOpen(false)}
                          className="text-sm text-[#135052] hover:text-[#0f3d42] font-medium"
                        >
                          {t('viewAll', { defaultValue: 'View All' })}
                        </Link>
                      )}
                    </div>

                    {/* Notifications List */}
                    <div className="overflow-y-auto flex-1">
                      {loadingNotifications ? (
                        <div className="p-8 text-center">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#135052] mx-auto mb-2"></div>
                          <p className="text-sm text-gray-500">{t('loadingNotifications', { defaultValue: 'Loading...' })}</p>
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p className="text-sm text-gray-500">{t('noNotifications', { defaultValue: 'No notifications' })}</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-gray-100">
                          {notifications.map((notification) => (
                            <button
                              key={notification._id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                                !notification.isRead ? 'bg-[#ACC7C1]/5' : ''
                              }`}
                            >
                              <div className="flex items-start space-x-3">
                                <div className={`flex-shrink-0 mt-1 ${
                                  notification.type === 'booking_accepted' ? 'text-green-500' :
                                  notification.type === 'booking_rejected' ? 'text-red-500' :
                                  'text-blue-500'
                                }`}>
                                  {notification.type === 'booking_accepted' ? (
                                    <CheckCircle className="w-5 h-5" />
                                  ) : notification.type === 'booking_rejected' ? (
                                    <XCircle className="w-5 h-5" />
                                  ) : (
                                    <AlertCircle className="w-5 h-5" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-medium mb-1 ${
                                    !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                                  }`}>
                                    {notification.title}
                                  </p>
                                  <p className="text-xs text-gray-600 line-clamp-2 mb-1">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-400">
                                    {formatNotificationDate(notification.createdAt)}
                                  </p>
                                </div>
                                {!notification.isRead && (
                                  <div className="flex-shrink-0 w-2 h-2 bg-[#135052] rounded-full mt-2"></div>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {user ? (
              <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3 lg:space-x-4' : 'space-x-3 lg:space-x-4'}`}>
                {/* User Menu */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center text-gray-700 hover:text-[#135052] transition-all duration-300 p-2 rounded-xl hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20"
                  >
                    <div className="w-8 h-8 bg-gradient-to-r from-[#135052] to-[#ACC7C1] rounded-full flex items-center justify-center text-white font-semibold text-sm">
                      {user?.name?.charAt(0) || user?.fullName?.charAt(0) || user?.username?.charAt(0) || user?.email?.charAt(0) || 'U'}
                    </div>
                    <span className="text-sm font-medium max-w-[160px] truncate bg-gradient-to-r from-gray-700 to-gray-600 bg-clip-text text-transparent mx-3">
                      {user?.name || user?.fullName || user?.username || user?.email || t('account')}
                    </span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                  
                  {/* User Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div 
                      className={`absolute ${isRTL ? 'left-0' : 'right-0'} top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-[9999] transform transition-all duration-200 ease-out`}
                      onClick={(e) => e.stopPropagation()}
                    >
                      {/* Only show Profile for non-supervisor users */}
                      {user.role !== 'supervisor' && (
                        <>
                          <Link 
                            to="/profile" 
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 transition-all duration-300 rounded-lg mx-2 min-h-[44px]"
                          >
                            <User className="w-5 h-5 mr-3" />
                            {t('profile')}
                          </Link>
                          
                          <div className="border-t border-gray-100 my-2"></div>
                        </>
                      )}
                      
                      <button 
                        onClick={() => {
                          handleLogout();
                          setIsUserMenuOpen(false);
                        }} 
                        className="flex items-center w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gradient-to-r hover:from-red-50 hover:to-pink-50 transition-all duration-300 rounded-lg mx-2 min-h-[44px]"
                      >
                        <LogOut className="w-5 h-5 mr-3" />
                        {t('logout')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3' : 'space-x-3'}`}>
                <Link to="/doctor-login" className="text-sm font-medium text-[#135052] hover:text-[#0f3d42] transition-all duration-300 hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 px-3 py-2 rounded-xl">
                  CliniTap For Doctors
                </Link>
                <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-[#135052] transition-all duration-300 hover:bg-gradient-to-r hover:from-[#135052]/10 hover:to-[#ACC7C1]/20 px-3 py-2 rounded-xl">{t('login')}</Link>
                <Link to="/signup" className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-3 sm:px-4 py-2 rounded-xl hover:from-[#135052]/90 hover:to-[#ACC7C1]/90 transition-all duration-300 text-sm font-medium shadow-lg hover:shadow-xl">
                  {t('signUp')}
                </Link>
              </div>
            )}
          </div>

          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal */}
      <ConfirmationModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        title={t('confirmLogout') || 'Confirm Logout'}
        message="Are you sure you want to logout?"
        confirmText={t('logout') || 'Logout'}
        cancelText={t('cancel') || 'Cancel'}
        type="warning"
      />
    </>
  );
};

export default Header;
