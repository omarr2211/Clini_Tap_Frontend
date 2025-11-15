
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { X, Home, Star, Lightbulb, Info, Phone, User, LogOut, Calendar, Shield, Users, Globe, FileText } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import Logo from './Logo';
import ConfirmationModal from './ConfirmationModal';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      // Prevent scrolling on body and html
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
    } else {
      // Restore scrolling
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
      document.body.style.height = '';
    };
  }, [isOpen]);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate('/');
    onClose();
    setShowLogoutConfirm(false);
  };

  const menuItems = [
    { path: '/', name: t('home'), icon: Home },
    { path: '/services', name: t('services'), icon: Shield },
    { path: '/advices', name: t('advices'), icon: Lightbulb },
    { path: '/about', name: t('about'), icon: Info },
    { path: '/contact', name: t('contact'), icon: Phone },
    { path: '/join-team', name: t('joinTeam'), icon: Users },
    { path: '/terms', name: t('termsOfService'), icon: FileText },
  ];

  // Add dashboard links for authenticated users
  const dashboardItems = [];
  
  if (user) {
    if (user.role === 'doctor') {
      dashboardItems.push({ path: '/doctor-dashboard', name: 'My Bookings', icon: Calendar });
    } else if (user.role === 'admin') {
      dashboardItems.push({ path: '/admin', name: 'My Bookings', icon: Shield });
    } else {
      // Default for patients or users without role
      dashboardItems.push({ path: '/dashboard', name: 'My Bookings', icon: Calendar });
    }
    
    // Always add a general dashboard link as fallback
    if (!dashboardItems.some(item => item.path === '/dashboard')) {
      dashboardItems.push({ path: '/dashboard', name: 'My Bookings', icon: Calendar });
    }
  }


  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[60]"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed top-0 h-full w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out z-[70] ${
        isRTL ? 'right-0' : 'left-0'
      } ${
        isOpen ? 'translate-x-0' : isRTL ? 'translate-x-full' : '-translate-x-full'
      }`}>
        {/* Header with Close Button */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Logo size="small" showText={false} />
            <span className="text-lg font-bold text-gray-800">{t('websiteName')}</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-4 space-y-2">
            {/* Dashboard Section for authenticated users */}
            {user && (
              <>
                <div className="px-3 py-2">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    My Bookings
                  </h3>
                </div>
                {dashboardItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3' : 'space-x-3'} px-3 py-2 text-gray-700 hover:text-[#135052] hover:bg-[#ACC7C1]/20 rounded-lg transition-all duration-200 ${
                      isActive(item.path) ? 'bg-[#135052]/20 text-[#135052]' : ''
                    }`}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                ))}
                <div className="border-t border-gray-200 my-4"></div>
              </>
            )}
            
            {/* Regular Menu Items */}
            {menuItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`flex items-center ${isRTL ? 'space-x-reverse space-x-3' : 'space-x-3'} px-3 py-2 text-gray-700 hover:text-[#135052] hover:bg-[#ACC7C1]/20 rounded-lg transition-all duration-200 ${
                  isActive(item.path) ? 'bg-[#135052]/20 text-[#135052]' : ''
                }`}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                <span className="font-medium">{item.name}</span>
              </Link>
            ))}
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">{t('websiteName')}</p>
            <p className="text-xs text-gray-500">© 2024 {t('allRightsReserved')}</p>
          </div>
        </div>
      </div>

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

export default Sidebar;
