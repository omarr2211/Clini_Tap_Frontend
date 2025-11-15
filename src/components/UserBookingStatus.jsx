import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import BookingTimer from './BookingTimer';
import { useTranslation } from 'react-i18next';

const UserBookingStatus = () => {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedBookings, setExpandedBookings] = useState(new Set());

  useEffect(() => {
    fetchUserBookings();
    
    // Refresh every 30 seconds
    const interval = setInterval(fetchUserBookings, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchUserBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/user');
      setBookings(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      setError(t('failedToLoadBookings'));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'accepted': return 'text-green-600 bg-green-50 border-green-200';
      case 'rejected': return 'text-red-600 bg-red-50 border-red-200';
      case 'timeout': return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'cancelled': return 'text-gray-600 bg-gray-50 border-gray-200';
      case 'completed': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'accepted': return '✅';
      case 'rejected': return '❌';
      case 'timeout': return '⏰';
      case 'cancelled': return '🚫';
      case 'completed': return '🎉';
      default: return '📋';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'pending': return t('waitingForDoctorResponse');
      case 'accepted': return t('bookingConfirmed');
      case 'rejected': return t('bookingRejected');
      case 'timeout': return t('requestExpired');
      case 'cancelled': return t('bookingCancelled');
      case 'completed': return t('appointmentCompleted');
      default: return t('unknownStatus');
    }
  };

  const toggleBookingDetails = (bookingId) => {
    const newExpanded = new Set(expandedBookings);
    if (newExpanded.has(bookingId)) {
      newExpanded.delete(bookingId);
    } else {
      newExpanded.add(bookingId);
    }
    setExpandedBookings(newExpanded);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">{t('loadingYourBookings')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={fetchUserBookings}
          className="mt-2 text-red-700 underline"
        >
          {t('tryAgain')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">{t('myBookings')}</h2>
        <button 
          onClick={fetchUserBookings}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t('refresh')}
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noBookingsFound')}</h3>
          <p className="text-gray-500 mb-6">{t('noBookingRequestsYet')}</p>
          <Link
            to="/services"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            <span className="mr-2">🏥</span>
            {t('bookAVisit') || 'Book a Visit'}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking) => {
            const isExpanded = expandedBookings.has(booking._id);
            return (
              <div 
                key={booking._id} 
                className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm"
              >
                {/* Basic Info - Always Visible */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getStatusIcon(booking.status)}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Dr. {booking.doctorId?.name || t('unknownDoctor')}
                      </h3>
                      <p className="text-sm text-gray-500">{booking.service}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {booking.status === 'pending' && (
                      <BookingTimer 
                        bookingId={booking._id} 
                        onExpired={() => fetchUserBookings()}
                      />
                    )}
                    <span className={`px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(booking.status)}`}>
                      {getStatusMessage(booking.status)}
                    </span>
                  </div>
                </div>

                {/* View Details Button */}
                <div className="flex justify-center">
                  <button
                    onClick={() => toggleBookingDetails(booking._id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                  >
                    {isExpanded ? 'Hide Details' : 'View Details'}
                  </button>
                </div>

                {/* Expanded Details - Only shown when expanded */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('service')}</p>
                        <p className="text-gray-900">{booking.service}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('dateTime')}</p>
                        <p className="text-gray-900">
                          {new Date(booking.date).toLocaleDateString()} at {booking.time}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('doctorPhone')}</p>
                        <p className="text-gray-900">{booking.doctorId?.phone || t('notProvided')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('requestedAt')}</p>
                        <p className="text-gray-900">
                          {new Date(booking.requestSentAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {booking.location && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700">{t('location')}</p>
                        <p className="text-gray-900">{booking.location.address}</p>
                        {booking.location.latitude && booking.location.longitude && (
                          <a 
                            href={`https://www.google.com/maps?q=${booking.location.latitude},${booking.location.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            {t('viewOnGoogleMaps')}
                          </a>
                        )}
                      </div>
                    )}

                    {booking.notes && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700">{t('notes')}</p>
                        <p className="text-gray-900 bg-gray-50 p-3 rounded">{booking.notes}</p>
                      </div>
                    )}

                    {booking.status === 'accepted' && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-green-800 mb-2">{t('bookingConfirmedTitle')}</h4>
                        <p className="text-green-700 text-sm">
                          {t('appointmentConfirmedMessage')}
                        </p>
                        {booking.doctorId?.phone && (
                          <p className="text-green-700 text-sm mt-2">
                            <strong>{t('doctorContact')}</strong> {booking.doctorId.phone}
                          </p>
                        )}
                        <div className="mt-4">
                          <Link
                            to={`/booking-confirmation?bookingId=${booking._id}`}
                            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all text-sm font-medium shadow"
                          >
                            Proceed to Payment
                          </Link>
                        </div>
                      </div>
                    )}

                    {booking.status === 'rejected' && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-red-800 mb-2">{t('bookingRejectedTitle')}</h4>
                        <p className="text-red-700 text-sm">
                          {booking.notes || t('doctorUnableToAccommodate')}
                        </p>
                        <p className="text-red-700 text-sm mt-2">
                          {t('tryBookingWithAnotherDoctor')}
                        </p>
                      </div>
                    )}

                    {booking.status === 'timeout' && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-yellow-800 mb-2">{t('requestExpiredTitle')}</h4>
                        <p className="text-yellow-700 text-sm">
                          {t('doctorDidNotRespond')}
                        </p>
                      </div>
                    )}

                    {booking.doctorResponseAt && (
                      <div className="text-sm text-gray-500">
                        {t('doctorRespondedAt')} {new Date(booking.doctorResponseAt).toLocaleString()}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserBookingStatus;
