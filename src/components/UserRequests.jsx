import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import BookingTimer from './BookingTimer';
import { useTranslation } from 'react-i18next';

const UserRequests = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedRequests, setExpandedRequests] = useState(new Set());

  useEffect(() => {
    fetchUserRequests();
  }, []);

  const fetchUserRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/user/requests');
      setRequests(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching user requests:', err);
      setError(t('failedToLoadRequests'));
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'timeout':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'rejected':
        return '❌';
      case 'timeout':
        return '⏰';
      default:
        return '❓';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'pending':
        return t('waitingForDoctor');
      case 'rejected':
        return t('requestRejected');
      case 'timeout':
        return t('requestExpired');
      default:
        return t('unknownStatus');
    }
  };

  const handleExpired = (requestId) => {
    setRequests(prev => prev.filter(req => req._id !== requestId));
  };

  const toggleRequestDetails = (requestId) => {
    const newExpanded = new Set(expandedRequests);
    if (newExpanded.has(requestId)) {
      newExpanded.delete(requestId);
    } else {
      newExpanded.add(requestId);
    }
    setExpandedRequests(newExpanded);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={fetchUserRequests}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t('tryAgain')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">{t('myRequests')}</h2>
        <button 
          onClick={fetchUserRequests}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t('refresh')}
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('noRequestsFound')}</h3>
          <p className="text-gray-600 mb-6">{t('noBookingRequestsYet')}</p>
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
          {requests.map((request) => {
            const isExpanded = expandedRequests.has(request._id);
            return (
              <div key={request._id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                {/* Basic Info - Always Visible */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getStatusIcon(request.status)}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Dr. {request.doctorId?.name || t('unknownDoctor')}
                      </h3>
                      <p className="text-sm text-gray-500">{request.service}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {request.status === 'pending' && (
                      <BookingTimer 
                        bookingId={request._id} 
                        onExpired={() => handleExpired(request._id)} 
                      />
                    )}
                    <span className={`px-3 py-1 rounded-full border text-sm font-medium ${getStatusColor(request.status)}`}>
                      {getStatusMessage(request.status)}
                    </span>
                  </div>
                </div>

                {/* View Details Button */}
                <div className="flex justify-center">
                  <button
                    onClick={() => toggleRequestDetails(request._id)}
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
                        <h4 className="font-medium text-gray-900 mb-2">{t('serviceDetails')}</h4>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p><strong>{t('service')}</strong> {request.service}</p>
                          <p><strong>{t('date')}</strong> {new Date(request.date).toLocaleDateString()}</p>
                          <p><strong>{t('time')}</strong> {request.time}</p>
                        </div>
                      </div>
                      
                      {request.location && (
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">{t('location')}</h4>
                          <div className="space-y-1 text-sm text-gray-600">
                            <p><strong>{t('address')}</strong> {request.location.address || t('notSpecified')}</p>
                            {request.location.accuracy && (
                              <p><strong>{t('accuracy')}</strong> {Math.round(request.location.accuracy)}m</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {request.notes && (
                      <div className="mb-4">
                        <h4 className="font-medium text-gray-900 mb-2">{t('notes')}</h4>
                        <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                          {request.notes}
                        </p>
                      </div>
                    )}

                    {request.status === 'rejected' && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-red-900 mb-2">{t('rejectionReason')}</h4>
                        <p className="text-sm text-red-700">{request.notes}</p>
                      </div>
                    )}

                    {request.status === 'timeout' && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                        <h4 className="font-medium text-yellow-900 mb-2">{t('requestExpiredTitle')}</h4>
                        <p className="text-sm text-yellow-700">
                          {t('requestExpiredDescription')}
                        </p>
                      </div>
                    )}

                    {request.doctorResponseAt && (
                      <div className="text-xs text-gray-500 mb-4">
                        <p><strong>{t('doctorResponseTime')}</strong> {new Date(request.doctorResponseAt).toLocaleString()}</p>
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      <p><strong>{t('requestSent')}</strong> {new Date(request.requestSentAt).toLocaleString()}</p>
                      {request.requestExpiresAt && (
                        <p><strong>{t('expires')}</strong> {new Date(request.requestExpiresAt).toLocaleString()}</p>
                      )}
                    </div>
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

export default UserRequests;
