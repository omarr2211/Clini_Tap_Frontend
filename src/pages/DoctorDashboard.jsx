import React, { useState, useEffect } from 'react';
import { User, Calendar, Clock, MapPin, Phone, Mail, Edit, Star, CheckCircle, XCircle, MessageSquare, Eye, FileText, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useReview } from '../contexts/ReviewContext';
import { useTranslation } from 'react-i18next';
import { updateAvailability, getAvailability, getDoctorReviews, respondToReview } from '../api/doctor';
import { getDoctorStats } from '../api/booking';
import api from '../api/axios';
import DoctorRequests from '../components/DoctorRequests';
import DoctorBookings from '../components/DoctorBookings';
import DentalCareRequests from '../components/DentalCareRequests';

const DoctorDashboard = () => {
  const { user, updateProfile } = useAuth();
  const { getDoctorReviews: getReviews, getDoctorRating } = useReview();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('bookings');
  const [availability, setAvailability] = useState({});
  const [isAvailable, setIsAvailable] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [isEditingAvailability, setIsEditingAvailability] = useState(false);
  const [respondingToReview, setRespondingToReview] = useState(null);
  const [reviewResponse, setReviewResponse] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editProfileData, setEditProfileData] = useState({
    name: '',
    email: '',
    phone: '',
    specialty: '',
    licenseNumber: '',
    serviceArea: '',
    bio: ''
  });
  const [serviceAreas, setServiceAreas] = useState([]);
  const [newServiceArea, setNewServiceArea] = useState('');
  const [stats, setStats] = useState({
    totalBookings: 0,
    completedBookings: 0,
    pendingBookings: 0,
    rating: 0
  });
  const [bookingsRefreshTrigger, setBookingsRefreshTrigger] = useState(0);

  const contextReviews = getReviews(user?.id || '');
  const rating = getDoctorRating(user?.id || '');

  // Load statistics
  const loadStats = async () => {
    try {
      console.log('🔍 Loading doctor stats for user:', user);
      console.log('🔍 User role:', user?.role);
      const response = await getDoctorStats();
      console.log('✅ Stats loaded:', response.data);
      setStats(response.data);
    } catch (error) {
      console.error('❌ Error loading stats:', error);
      console.error('❌ Error details:', error.response?.data);
    }
  };

  // Load availability, reviews on component mount
  useEffect(() => {
    if (user && user.role === 'doctor') {
      console.log('🔍 User is a doctor, loading stats...');
      loadStats();
      loadAvailability();
      loadReviews();
      setIsLoading(false);
    } else if (user) {
      console.log('⚠️ User is not a doctor, role:', user.role);
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setEditProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        specialty: user.specialty || '',
        licenseNumber: user.licenseNumber || '',
        serviceArea: user.serviceArea || '',
        bio: user.bio || ''
      });
      // Initialize service areas from user data
      if (user.serviceAreas && Array.isArray(user.serviceAreas)) {
        setServiceAreas(user.serviceAreas);
      } else if (user.serviceArea) {
        setServiceAreas([user.serviceArea]);
      }
    }
  }, [user]);

  const loadAvailability = async () => {
    try {
      const response = await getAvailability();
      setAvailability(response.data.availability || {});
      setIsAvailable(response.data.isAvailable);
    } catch (error) {
      console.error('Failed to load availability:', error);
    }
  };

  const loadReviews = async () => {
    try {
      const response = await getDoctorReviews();
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    }
  };

  const handleAvailabilityUpdate = async () => {
    try {
      await updateAvailability({ availability, isAvailable });
      setIsEditingAvailability(false);
      alert(t('availabilityUpdatedSuccessfully'));
    } catch (error) {
      alert(t('failedToUpdateAvailability'));
    }
  };

  const handleReviewResponse = async () => {
    if (!reviewResponse.trim()) {
      alert(t('pleaseEnterResponse'));
      return;
    }

    try {
      await respondToReview({
        reviewId: respondingToReview._id,
        response: reviewResponse
      });
      setReviewResponse('');
      setRespondingToReview(null);
      loadReviews(); // Reload reviews to show the response
      alert(t('responseSentSuccessfully'));
    } catch (error) {
      alert(t('failedToSendResponse'));
    }
  };

  const handleProfileUpdate = async () => {
    try {
      // Only update service areas for doctors
      const updateData = {
        serviceAreas: serviceAreas
      };
      await updateProfile(updateData);
      setIsEditingProfile(false);
      alert(t('serviceAreasUpdatedSuccessfully'));
      // Refresh user data
      window.location.reload();
    } catch (error) {
      console.error('Error updating profile:', error);
      alert(t('failedToUpdateServiceAreas'));
    }
  };

  const addServiceArea = () => {
    if (newServiceArea.trim() && !serviceAreas.includes(newServiceArea.trim())) {
      setServiceAreas([...serviceAreas, newServiceArea.trim()]);
      setNewServiceArea('');
    }
  };

  const removeServiceArea = (areaToRemove) => {
    setServiceAreas(serviceAreas.filter(area => area !== areaToRemove));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-600">{t('pleaseLoginToAccessDashboard')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('doctorDashboard')}</h1>
              <p className="text-gray-600">{t('welcomeBack')}, {t('doctorPrefix')} {user.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">{t('rating')}</p>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="ml-1 text-sm font-medium">{rating.toFixed(1)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('totalBookings')}</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('completed')}</p>
                <p className="text-2xl font-bold text-gray-900">{stats.completedBookings}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('pending')}</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingBookings}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Star className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{t('rating')}</p>
                <p className="text-2xl font-bold text-gray-900">{stats.rating.toFixed(1)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-transparent rounded-lg shadow-none">
          <div className="border-b border-gray-200 bg-white rounded-lg shadow">
            <nav className="flex justify-center items-center px-4 py-2">
              <div className="flex space-x-1 md:space-x-4 lg:space-x-6 xl:space-x-8">
                <button
                  onClick={() => setActiveTab('bookings')}
                  className={`py-3 px-3 md:px-4 lg:px-6 border-b-2 font-medium text-sm transition-all duration-200 ${
                    activeTab === 'bookings'
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {t('bookings')}
                </button>
                <button
                  onClick={() => setActiveTab('requests')}
                  className={`py-3 px-3 md:px-4 lg:px-6 border-b-2 font-medium text-sm transition-all duration-200 ${
                    activeTab === 'requests'
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {t('requests')}
                </button>
                {user?.specialty === 'Dental Care' && (
                  <button
                    onClick={() => setActiveTab('dental-requests')}
                    className={`py-3 px-3 md:px-4 lg:px-6 border-b-2 font-medium text-sm transition-all duration-200 ${
                      activeTab === 'dental-requests'
                        ? 'border-green-500 text-green-600 bg-green-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {t('dentalCareRequests')}
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('reviews')}
                  className={`py-3 px-3 md:px-4 lg:px-6 border-b-2 font-medium text-sm transition-all duration-200 ${
                    activeTab === 'reviews'
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {t('reviews')}
                </button>
                <button
                  onClick={() => setActiveTab('availability')}
                  className={`py-3 px-3 md:px-4 lg:px-6 border-b-2 font-medium text-sm transition-all duration-200 ${
                    activeTab === 'availability'
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {t('availability')}
                </button>
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`py-3 px-3 md:px-4 lg:px-6 border-b-2 font-medium text-sm transition-all duration-200 ${
                    activeTab === 'profile'
                      ? 'border-green-500 text-green-600 bg-green-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {t('profile')}
                </button>
              </div>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-0">
            {activeTab === 'bookings' && (
              <DoctorBookings refreshTrigger={bookingsRefreshTrigger} />
            )}

            {activeTab === 'requests' && (
              <DoctorRequests onBookingAccepted={(bookingId) => {
                // Trigger refresh of bookings list
                setBookingsRefreshTrigger(prev => prev + 1);
                // Switch to bookings tab to show the newly accepted booking
                setActiveTab('bookings');
                // Reload stats to reflect the change
                loadStats();
              }} />
            )}

            {activeTab === 'dental-requests' && (
              <DentalCareRequests />
            )}

            {activeTab === 'reviews' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">{t('reviewsAndFeedback')}</h2>
                {reviews.length === 0 ? (
                  <div className="text-center py-8">
                    <Star className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">{t('noReviewsYet')}</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review._id} className="border border-gray-200 rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-5 h-5 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600">{t('by')} {review.user?.name || t('anonymous')}</span>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-700 mb-4">{review.comment}</p>
                        {review.response ? (
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm font-medium text-gray-900 mb-2">{t('yourResponse')}:</p>
                            <p className="text-sm text-gray-700">{review.response}</p>
                          </div>
                        ) : (
                          <button
                            onClick={() => setRespondingToReview(review)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          >
                            {t('respondToReview')}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'availability' && (
              <div className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">{t('availabilitySettings')}</h2>
                  <button
                    onClick={() => setIsEditingAvailability(!isEditingAvailability)}
                    className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                      isEditingAvailability 
                        ? 'bg-red-500 text-white hover:bg-red-600' 
                        : 'bg-[#135052] text-white hover:bg-[#0f3d42]'
                    }`}
                  >
                    <Edit className="w-4 h-4" />
                    <span>{isEditingAvailability ? t('cancel') : t('editAvailability')}</span>
                  </button>
                </div>

                {isEditingAvailability ? (
                  <div className="space-y-6">
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          type="checkbox"
                          checked={isAvailable}
                          onChange={(e) => setIsAvailable(e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="ml-2 text-sm font-medium text-gray-700">{t('availableForBookings')}</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                        <div key={day} className="border border-gray-200 rounded-lg p-4">
                          <h3 className="font-medium text-gray-900 mb-3">{t(day)}</h3>
                          <div className="space-y-2">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={availability[day]?.available || false}
                                onChange={(e) => {
                                  setAvailability(prev => ({
                                    ...prev,
                                    [day]: {
                                      ...prev[day],
                                      available: e.target.checked
                                    }
                                  }));
                                }}
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="ml-2 text-sm text-gray-700">{t('available')}</span>
                            </label>
                            {availability[day]?.available && (
                              <div className="ml-6 space-y-2">
                                <div>
                                  <label className="block text-sm text-gray-700">{t('startTime')}</label>
                                  <input
                                    type="time"
                                    value={availability[day]?.startTime || '09:00'}
                                    onChange={(e) => {
                                      setAvailability(prev => ({
                                        ...prev,
                                        [day]: {
                                          ...prev[day],
                                          startTime: e.target.value
                                        }
                                      }));
                                    }}
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm text-gray-700">{t('endTime')}</label>
                                  <input
                                    type="time"
                                    value={availability[day]?.endTime || '17:00'}
                                    onChange={(e) => {
                                      setAvailability(prev => ({
                                        ...prev,
                                        [day]: {
                                          ...prev[day],
                                          endTime: e.target.value
                                        }
                                      }));
                                    }}
                                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex space-x-4">
                      <button
                        onClick={handleAvailabilityUpdate}
                        className="bg-[#135052] text-white px-6 py-2 rounded-lg hover:bg-[#0f3d42] transition-colors font-medium"
                      >
                        {t('saveChanges')}
                      </button>
                      <button
                        onClick={() => setIsEditingAvailability(false)}
                        className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                      >
                        {t('cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                      <div key={day} className="border border-gray-200 rounded-lg p-4">
                        <h3 className="font-medium text-gray-900 mb-2">{t(day)}</h3>
                        {availability[day]?.available ? (
                          <p className="text-sm text-gray-600">
                            {availability[day].startTime} - {availability[day].endTime}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-500">{t('notAvailable')}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'profile' && (
              <div className="mt-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">{t('serviceAreas')}</h2>
                  <button
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                      isEditingProfile 
                        ? 'bg-red-500 text-white hover:bg-red-600' 
                        : 'bg-[#135052] text-white hover:bg-[#0f3d42]'
                    }`}
                  >
                    <Edit className="w-4 h-4" />
                    <span>{isEditingProfile ? t('cancel') : t('editProfile')}</span>
                  </button>
                </div>

                {isEditingProfile ? (
                  <div className="space-y-6">
                    {/* Service Areas Management */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('serviceAreas')}</label>
                      <div className="space-y-3">
                        {serviceAreas.map((area, index) => (
                          <div key={index} className="flex items-center space-x-2">
                            <span className="flex-1 px-3 py-2 bg-gray-100 rounded-md text-sm">{area}</span>
                            <button
                              onClick={() => removeServiceArea(area)}
                              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={newServiceArea}
                            onChange={(e) => setNewServiceArea(e.target.value)}
                            placeholder={t('addServiceArea')}
                            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm"
                          />
                          <button
                            onClick={addServiceArea}
                            className="p-2 bg-[#135052] text-white hover:bg-[#0f3d42] rounded-md transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-4">
                      <button
                        onClick={handleProfileUpdate}
                        className="bg-[#135052] text-white px-6 py-2 rounded-lg hover:bg-[#0f3d42] transition-colors font-medium"
                      >
                        {t('saveProfile')}
                      </button>
                      <button
                        onClick={() => setIsEditingProfile(false)}
                        className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition-colors"
                      >
                        {t('cancel')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Read-only Profile Information */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('fullName')}</label>
                        <p className="text-gray-900">{user.name || t('notSet')}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('email')}</label>
                        <p className="text-gray-900">{user.email || t('notSet')}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('phone')}</label>
                        <p className="text-gray-900">{user.phone || t('notSet')}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('specialty')}</label>
                        <p className="text-gray-900">{user.specialty || t('notSet')}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">{t('licenseNumber')}</label>
                        <p className="text-gray-900">{user.licenseNumber || t('notSet')}</p>
                      </div>
                    </div>
                    
                    {/* Service Areas Display */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">{t('serviceAreas')}</label>
                      <div className="space-y-2">
                        {serviceAreas.length > 0 ? (
                          serviceAreas.map((area, index) => (
                            <div key={index} className="px-3 py-2 bg-gray-100 rounded-md text-sm">
                              {area}
                            </div>
                          ))
                        ) : (
                          <p className="text-gray-500 text-sm">{t('noServiceAreas')}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Response Modal */}
      {respondingToReview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">{t('respondToReview')}</h3>
            <textarea
              value={reviewResponse}
              onChange={(e) => setReviewResponse(e.target.value)}
              placeholder={t('enterYourResponse')}
              className="w-full p-3 border border-gray-300 rounded-lg mb-4 h-32 resize-none"
            />
            <div className="flex space-x-3">
              <button
                onClick={handleReviewResponse}
                className="flex-1 bg-[#135052] text-white py-2 px-4 rounded-lg hover:bg-[#0f3d42] transition-colors font-medium"
              >
                {t('sendResponse')}
              </button>
              <button
                onClick={() => {
                  setRespondingToReview(null);
                  setReviewResponse('');
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors font-medium"
                      >
                        {t('cancel')}
                      </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
