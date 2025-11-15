import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { getPendingDentalRequests, acceptDentalRequest } from '../api/dentalCare';
import { useTranslation } from 'react-i18next';
import { 
  Clock, 
  MapPin, 
  User, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Timer, 
  Phone, 
  MessageCircle,
  Loader2,
  RefreshCw
} from 'lucide-react';

const DentalCareRequests = () => {
  const { user } = useContext(AuthContext);
  const { showSuccess, showError, showInfo } = useNotification();
  const { t } = useTranslation();
  
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingRequest, setAcceptingRequest] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Load pending requests
  const loadPendingRequests = async () => {
    try {
      setLoading(true);
      const response = await getPendingDentalRequests();
      console.log('API Response:', response); // Debug log
      setPendingRequests(response.requests || []);
    } catch (error) {
      console.error('Error loading pending requests:', error);
      showError(t('failedToLoadPendingRequests'));
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh requests and update timer
  useEffect(() => {
    loadPendingRequests();

    // Update current time every second for timer
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    if (autoRefresh) {
      const refreshInterval = setInterval(() => {
        loadPendingRequests();
      }, 10000); // Refresh every 10 seconds

      return () => {
        clearInterval(timeInterval);
        clearInterval(refreshInterval);
      };
    }

    return () => clearInterval(timeInterval);
  }, [autoRefresh]);

  // Accept a request
  const handleAcceptRequest = async (requestId) => {
    try {
      setAcceptingRequest(requestId);
      const response = await acceptDentalRequest(requestId);
      
      showSuccess(t('requestAcceptedSuccessfully'));
      
      // Remove the accepted request from the list
      setPendingRequests(prev => prev.filter(req => req._id !== requestId));
      
      // Show doctor contact info
      if (response.doctor) {
        showInfo(`${t('patientWillBeNotified')} ${response.doctor.phone}`);
      }
      
    } catch (error) {
      console.error('Error accepting request:', error);
      showError(error.error || t('failedToAcceptRequest'));
    } finally {
      setAcceptingRequest(null);
    }
  };

  // Calculate remaining time in seconds
  const calculateRemainingTime = (expiresAt) => {
    if (!expiresAt) return 0;
    const expires = new Date(expiresAt);
    const diff = Math.max(0, Math.floor((expires - currentTime) / 1000));
    return diff;
  };

  // Check if request can be accepted
  const canAcceptRequest = (request) => {
    if (request.status !== 'pending') return false;
    const remainingTime = calculateRemainingTime(request.requestExpiresAt);
    return remainingTime > 0;
  };

  // Format time for display
  const formatTime = (seconds) => {
    if (!seconds || seconds <= 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">{t('loadingPendingRequests')}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('dentalCareRequests')}</h2>
          <p className="text-gray-600">{t('availableRequestsFromPatients')}</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={loadPendingRequests}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{t('refresh')}</span>
          </button>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded"
            />
                          <span className="text-sm text-gray-600">{t('autoRefresh')}</span>
          </label>
        </div>
      </div>

      {/* Requests List */}
      {pendingRequests.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-gray-400" />
          </div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noPendingRequests')}</h3>
            <p className="text-gray-600">{t('noDentalCareRequestsWaiting')}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingRequests.map((request) => (
            <div
              key={request._id}
              className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow"
            >
              {/* Timer Header */}
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Timer className="w-5 h-5 text-white" />
                    <span className="text-white font-medium">{t('timeRemaining')}</span>
                  </div>
                  <span className="text-white font-mono text-lg">
                    {formatTime(calculateRemainingTime(request.requestExpiresAt))}
                  </span>
                </div>
              </div>

              {/* Request Content */}
              <div className="p-6 space-y-4">
                {/* Patient Info */}
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{request.userId?.name}</h3>
                    <p className="text-sm text-gray-500">{request.userId?.phone}</p>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{formatDate(request.date)} at {request.time}</span>
                  </div>
                  
                  {request.location?.address && (
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span className="truncate">{request.location.address}</span>
                    </div>
                  )}
                </div>

                {/* Checkup Details */}
                {request.checkupDetails && (
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">{t('checkupDetails')}</span>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {request.checkupDetails}
                    </p>
                  </div>
                )}

                {/* Additional Notes */}
                {request.notes && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-blue-700">{t('additionalNotes')}</span>
                    </div>
                    <p className="text-sm text-blue-600 line-clamp-2">
                      {request.notes}
                    </p>
                  </div>
                )}

                {/* Promo Code Info */}
                {request.promoCode && (
                  <div className="bg-green-50 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-green-700">{t('promoCodeApplied')}</span>
                      <span className="text-sm text-green-600">
                        -{request.discountAmount} EGP
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2 pt-2">
                  <button
                    onClick={() => handleAcceptRequest(request._id)}
                    disabled={acceptingRequest === request._id || !canAcceptRequest(request)}
                    className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {acceptingRequest === request._id ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{t('accepting')}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>{t('acceptRequest')}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Contact Buttons (after acceptance) */}
                {request.status === 'accepted' && (
                  <div className="flex space-x-2 pt-2">
                    <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <Phone className="w-4 h-4" />
                      <span>{t('callPatient')}</span>
                    </button>
                    <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      <span>{t('whatsapp')}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Status Badge */}
              <div className="px-6 pb-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  request.status === 'accepted' ? 'bg-green-100 text-green-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {request.status === 'pending' ? t('pending') : 
                   request.status === 'accepted' ? t('accepted') : 
                   request.status === 'rejected' ? t('rejected') : 
                   request.status === 'expired' ? t('expired') : 
                   request.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Panel */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">{t('howItWorks')}</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>{t('patientsSendRequests')}</li>
          <li>{t('allDoctorsCanSee')}</li>
          <li>{t('firstDoctorGetsRequest')}</li>
          <li>{t('requestsExpireAfter5Minutes')}</li>
          <li>{t('receivePatientContactInfo')}</li>
        </ul>
      </div>
    </div>
  );
};

export default DentalCareRequests;
