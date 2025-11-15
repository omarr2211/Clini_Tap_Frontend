import React, { useState, useEffect } from 'react';
import { User, Calendar, Clock, MapPin, Phone, Mail, Edit, Star, FileText, History, Gift, CheckCircle, XCircle, Clock as ClockIcon, Menu } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../api/axios';
import { createReview } from '../api/reviews';
import { getUserPromoCodes, claimPromoCode } from '../api/promoCode';
import Sidebar from '../components/Sidebar';
import UserRequests from '../components/UserRequests';
import UserBookingStatus from '../components/UserBookingStatus';
import UserNotifications from '../components/UserNotifications';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

const Dashboard = () => {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState('bookings');
  const [isEditing, setIsEditing] = useState(false);
  const [reviewing, setReviewing] = useState(null);
  const [reviewData, setReviewData] = useState({ rating: 0, comment: '' });
  const [hoverRating, setHoverRating] = useState(0);
  const [promoCodes, setPromoCodes] = useState([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [editData, setEditData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    buildingNo: user?.buildingNo || '',
    apartmentNo: user?.apartmentNo || '',
    streetName: user?.streetName || '',
    area: user?.area || '',
    emergencyContact: user?.emergencyContact || '',
    medicalHistory: user?.medicalHistory || ''
  });

  const areaOptions = [
    'Fifth Settlement',
    'First Settlement', 
    'Madinaty',
    'Sherouk City',
    'El Rehab',
    'Masr El Gedida'
  ];

  const handleSave = async () => {
    const success = await updateProfile(editData);
    if (success) {
    setIsEditing(false);
    } else {
      alert(t('failedToUpdateProfile'));
    }
  };

  // Check URL parameter for tab
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'notifications') {
      setActiveTab('notifications');
    }
  }, [searchParams]);

  // Load data when component mounts or when specific tabs are active
  useEffect(() => {
    if (user) {
      // No wallet logic
    }
  }, [user, activeTab]);

  const loadPromoCodes = async () => {
    if (!user) return;
    
    setLoadingPromos(true);
    try {
      const response = await getUserPromoCodes(user._id);
      setPromoCodes(response.promoCodes || []);
    } catch (error) {
      console.error('Error loading promo codes:', error);
      setPromoCodes([]);
    } finally {
      setLoadingPromos(false);
    }
  };

  const handleClaimPromo = async (promoCodeId) => {
    try {
      await claimPromoCode(promoCodeId);
      await loadPromoCodes(); // Refresh the list
      alert(t('promoCodeClaimedSuccessfully'));
    } catch (error) {
      alert(t('failedToClaimPromoCode'));
    }
  };

  


  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'used':
        return <XCircle className="w-5 h-5 text-gray-400" />;
      case 'expired':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'pending':
        return <ClockIcon className="w-5 h-5 text-yellow-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active':
        return t('active');
      case 'used':
        return t('used');
      case 'expired':
        return t('expired');
      case 'pending':
        return t('pendingClaim');
      default:
        return t('unknown');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'used':
        return 'text-gray-600 bg-gray-100';
      case 'expired':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (!user) {
    return <div>{t('pleaseLoginToViewDashboard')}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Main Navigation Sidebar */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      {/* Mobile Menu Button */}
      <button 
        onClick={() => setIsSidebarOpen(true)}
        className="fixed top-4 left-4 z-40 lg:hidden bg-white p-2 rounded-lg shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <Menu className="h-5 w-5 text-gray-600" />
      </button>

      {/* Main Content */}
      <div className="flex-1 lg:ml-0">
        <div className="py-4 sm:py-6 lg:py-8">
          <div className="max-w-6xl mx-auto px-2 sm:px-4 lg:px-6">
            <div className="bg-white rounded-xl sm:rounded-2xl shadow-xl overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="bg-white p-2 sm:p-3 rounded-full">
                    <User className="w-6 h-6 sm:w-8 sm:h-8 text-[#135052]" />
                  </div>
                  <div>
                    <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-white">{user.name}</h1>
                    <p className="text-white/80 text-sm sm:text-base">{t('patientDashboard')}</p>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="border-b border-gray-200">
                <nav className="flex flex-wrap gap-1 sm:gap-2 lg:gap-4 px-2 sm:px-4 lg:px-6 py-1 sm:py-2">
                  <button
                    onClick={() => setActiveTab('bookings')}
                    className={`py-2 sm:py-3 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
                      activeTab === 'bookings'
                        ? 'border-[#135052] text-[#135052]'
                        : 'border-transparent text-gray-500 hover:text-[#135052] hover:border-[#ACC7C1]'
                    }`}
                  >
                    {t('myBookings')}
                  </button>
                  <button
                    onClick={() => setActiveTab('requests')}
                    className={`py-2 sm:py-3 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
                      activeTab === 'requests'
                        ? 'border-[#135052] text-[#135052]'
                        : 'border-transparent text-gray-500 hover:text-[#135052] hover:border-[#ACC7C1]'
                    }`}
                  >
                    {t('myRequests')}
                  </button>
                  <button
                    onClick={() => setActiveTab('notifications')}
                    className={`py-2 sm:py-3 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap relative ${
                      activeTab === 'notifications'
                        ? 'border-[#135052] text-[#135052]'
                        : 'border-transparent text-gray-500 hover:text-[#135052] hover:border-[#ACC7C1]'
                    }`}
                  >
                    {t('notifications', { defaultValue: 'Notifications' })}
                  </button>
                  {/* <button
                    onClick={() => setActiveTab('profile')}
                    className={`py-2 sm:py-3 px-2 sm:px-3 border-b-2 font-medium text-xs sm:text-sm transition-colors whitespace-nowrap ${
                      activeTab === 'profile'
                        ? 'border-[#135052] text-[#135052]'
                        : 'border-transparent text-gray-500 hover:text-[#135052] hover:border-[#ACC7C1]'
                    }`}
                  >
                    {t('profile')}
                  </button> */}
                  
                  {/* Promotions tab removed */}
                </nav>
              </div>

              {/* Tab Content */}
              <div className="p-2 sm:p-3 lg:p-4">
                {activeTab === 'bookings' && (
                  <UserBookingStatus />
                )}

                {activeTab === 'requests' && (
                  <UserRequests />
                )}

                {activeTab === 'notifications' && (
                  <UserNotifications />
                )}

                {/* Promotions content removed */}

                {activeTab === 'profile' && (
                  <div>
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-3">
                      <div>
                        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">{t('profileInformation')}</h2>
                        <p className="text-gray-500 text-xs sm:text-sm">{t('managePersonalDetails')}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        {!isEditing ? (
                          <button
                            onClick={() => setIsEditing(true)}
                            className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-3 sm:px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg text-xs sm:text-sm font-medium"
                          >
                            <Edit className="w-3 h-3" />
                            <span>{t('editProfile')}</span>
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={handleSave}
                              className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-3 sm:px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg text-xs sm:text-sm font-medium"
                            >
                              <span>{t('saveChanges')}</span>
                            </button>
                            <button
                              onClick={() => {
                                setIsEditing(false);
                                setEditData({
                                  name: user?.name || '',
                                  phone: user?.phone || '',
                                  buildingNo: user?.buildingNo || '',
                                  apartmentNo: user?.apartmentNo || '',
                                  streetName: user?.streetName || '',
                                  area: user?.area || '',
                                  emergencyContact: user?.emergencyContact || '',
                                  medicalHistory: user?.medicalHistory || ''
                                });
                              }}
                              className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-3 sm:px-4 py-2 rounded-lg hover:bg-gray-200 transition-all duration-300 transform hover:scale-105 shadow-sm hover:shadow-md text-xs sm:text-sm font-medium"
                            >
                              <span>{t('cancel')}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                      <div>
                        <h3 className="font-medium text-gray-900 mb-4">{t('personalInformation')}</h3>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('fullName')}</label>
                            {isEditing ? (
                              <input
                                type="text"
                                value={editData.name}
                                onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                              />
                            ) : (
                              <p className="text-gray-900">{user.name}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('phoneNumber')}</label>
                            {isEditing ? (
                              <input
                                type="tel"
                                value={editData.phone}
                                onChange={(e) => setEditData(prev => ({ ...prev, phone: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                              />
                            ) : (
                              <p className="text-gray-900">{user.phone}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('email')}</label>
                            <p className="text-gray-900">{user.email}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-medium text-gray-900 mb-4">{t('addressInformation')}</h3>
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">{t('buildingNo')}</label>
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editData.buildingNo}
                                  onChange={(e) => setEditData(prev => ({ ...prev, buildingNo: e.target.value }))}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                                />
                              ) : (
                                <p className="text-gray-900">{user.buildingNo || t('notProvided')}</p>
                              )}
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">{t('apartmentNo')}</label>
                              {isEditing ? (
                                <input
                                  type="text"
                                  value={editData.apartmentNo}
                                  onChange={(e) => setEditData(prev => ({ ...prev, apartmentNo: e.target.value }))}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                                />
                              ) : (
                                <p className="text-gray-900">{user.apartmentNo || t('notProvided')}</p>
                              )}
                            </div>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('streetName')}</label>
                            {isEditing ? (
                              <input
                                type="text"
                                value={editData.streetName}
                                onChange={(e) => setEditData(prev => ({ ...prev, streetName: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                              />
                            ) : (
                              <p className="text-gray-900">{user.streetName || t('notProvided')}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('area')}</label>
                            {isEditing ? (
                              <select
                                value={editData.area}
                                onChange={(e) => setEditData(prev => ({ ...prev, area: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                              >
                                <option value="">{t('selectArea')}</option>
                                {areaOptions.map(area => (
                                  <option key={area} value={area}>{area}</option>
                                ))}
                              </select>
                            ) : (
                              <p className="text-gray-900">{user.area || t('notProvided')}</p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="md:col-span-2">
                        <h3 className="font-medium text-gray-900 mb-4">{t('emergencyContact')}</h3>
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('emergencyContact')}</label>
                            {isEditing ? (
                              <input
                                type="tel"
                                value={editData.emergencyContact}
                                onChange={(e) => setEditData(prev => ({ ...prev, emergencyContact: e.target.value }))}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                              />
                            ) : (
                              <p className="text-gray-900">{user.emergencyContact || t('notProvided')}</p>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700">{t('medicalHistory')}</label>
                            {isEditing ? (
                              <textarea
                                value={editData.medicalHistory}
                                onChange={(e) => setEditData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent text-sm"
                                placeholder={t('medicalHistoryPlaceholder')}
                              />
                            ) : (
                              <p className="text-gray-900">{user.medicalHistory || t('noMedicalHistoryProvided')}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
