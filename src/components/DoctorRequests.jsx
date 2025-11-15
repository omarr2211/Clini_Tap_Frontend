import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import BookingTimer from './BookingTimer';
import { useTranslation } from 'react-i18next';

const DoctorRequests = ({ onBookingAccepted }) => {
  const { t } = useTranslation();
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/doctor/pending');
      setPendingRequests(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching pending requests:', err);
      setError(t('failedToLoadPendingRequests'));
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (bookingId) => {
    try {
      if (processingId) return;
      setProcessingId(bookingId);
      await api.put(`/bookings/${bookingId}/accept`);
      setPendingRequests(prev => prev.filter(req => req._id !== bookingId));
      // Ensure sync with server list
      fetchPendingRequests();
      
      // Notify parent component that a booking was accepted
      if (onBookingAccepted) {
        onBookingAccepted(bookingId);
      }
      
      alert(t('requestAcceptedSuccessfully'));
    } catch (err) {
      console.error('Error accepting request:', err?.response?.data || err);
      alert((err?.response?.data?.error) || t('failedToAcceptRequest'));
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (bookingId) => {
    if (!rejectReason.trim()) {
      alert(t('pleaseProvideRejectionReason'));
      return;
    }

    try {
      await api.put(`/bookings/${bookingId}/reject`, { reason: rejectReason });
      setPendingRequests(prev => prev.filter(req => req._id !== bookingId));
      // Ensure sync with server list
      fetchPendingRequests();
      setRejectReason('');
      setRejectingId(null);
      alert(t('requestRejectedSuccessfully'));
    } catch (err) {
      console.error('Error rejecting request:', err);
      alert(t('failedToRejectRequest'));
    }
  };

  const handleCancelAccepted = async (bookingId) => {
    const confirmed = window.confirm(
      t('areYouSureCancel')
    );

    if (!confirmed) return;

    try {
      const response = await api.put(`/bookings/${bookingId}/cancel-by-doctor`);
      alert(`${t('bookingCancelledSuccessfully')} ${response.data.penalty.doctorBalance} EGP`);
      // Refresh the list to show updated status
      fetchPendingRequests();
    } catch (err) {
      console.error('Error cancelling booking:', err);
      alert(t('failedToCancelBooking'));
    }
  };

  const handleExpired = (bookingId) => {
    setPendingRequests(prev => prev.filter(req => req._id !== bookingId));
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
          onClick={fetchPendingRequests}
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
        <h2 className="text-2xl font-bold text-gray-900">{t('pendingRequests')}</h2>
        <button 
          onClick={fetchPendingRequests}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t('refresh')}
        </button>
      </div>

      {pendingRequests.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('noPendingRequests')}</h3>
          <p className="text-gray-600">{t('noPendingRequestsMessage')}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {pendingRequests.map((request) => (
            <div key={request._id} className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {request.userId?.name || t('unknownPatient')}
                  </h3>
                  <p className="text-sm text-gray-500">{request.userId?.email}</p>
                  {request.userId?.phone && (
                    <p className="text-sm text-gray-500">{request.userId.phone}</p>
                  )}
                </div>
                <BookingTimer 
                  bookingId={request._id} 
                  onExpired={() => handleExpired(request._id)} 
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">{t('serviceDetails')}</h4>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p><strong>{t('service')}:</strong> {request.service}</p>
                    <p><strong>{t('date')}:</strong> {new Date(request.date).toLocaleDateString()}</p>
                    <p><strong>{t('time')}:</strong> {request.time}</p>
                  </div>
                </div>
                
                {request.location && (
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">{t('location')}</h4>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p><strong>{t('address')}:</strong> {request.location.address || t('notSpecified')}</p>
                      {request.location.accuracy && (
                        <p><strong>{t('accuracy')}:</strong> {Math.round(request.location.accuracy)}m</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {request.patientDetails && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">{t('patientInformation')}</h4>
                  <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('patientName')}</p>
                        <p className="text-sm text-gray-900">{request.patientDetails.patientName}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('age')}</p>
                        <p className="text-sm text-gray-900">{request.patientDetails.patientAge}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('gender')}</p>
                        <p className="text-sm text-gray-900 capitalize">{request.patientDetails.patientGender}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">{t('phone')}</p>
                        <p className="text-sm text-gray-900">+20{request.patientDetails.patientPhone}</p>
                      </div>
                      {request.patientDetails.patientEmail && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">{t('email')}</p>
                          <p className="text-sm text-gray-900">{request.patientDetails.patientEmail}</p>
                        </div>
                      )}
                      {request.patientDetails.emergencyContact && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">{t('emergencyContact')}</p>
                          <p className="text-sm text-gray-900">{request.patientDetails.emergencyContact}</p>
                        </div>
                      )}
                      {request.patientDetails.emergencyPhone && (
                        <div>
                          <p className="text-sm font-medium text-gray-700">{t('emergencyPhone')}</p>
                          <p className="text-sm text-gray-900">+20{request.patientDetails.emergencyPhone}</p>
                        </div>
                      )}
                    </div>
                    
                    <div className="border-t pt-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">{t('chiefComplaint')}</p>
                      <p className="text-sm text-gray-900 bg-white p-2 rounded border">
                        {request.patientDetails.chiefComplaint}
                      </p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">{t('symptoms')}</p>
                      <p className="text-sm text-gray-900 bg-white p-2 rounded border">
                        {request.patientDetails.symptoms}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {request.notes && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">{t('patientNotes')}</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    {request.notes}
                  </p>
                </div>
              )}

              <div className="flex space-x-3">
                <button 
                  onClick={() => handleAccept(request._id)}
                  onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); handleAccept(request._id); }}
                  disabled={!request.canRespond || processingId === request._id}
                  className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  ✅ {t('acceptRequest')}
                </button>
                <button 
                  onClick={() => setRejectingId(request._id)}
                  onTouchEnd={(e) => { e.preventDefault(); e.stopPropagation(); setRejectingId(request._id); }}
                  disabled={!request.canRespond || processingId === request._id}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  ❌ {t('rejectRequest')}
                </button>
              </div>

              {/* Rejection Modal */}
              {rejectingId === request._id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <h3 className="text-lg font-semibold mb-4">{t('rejectRequest')}</h3>
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder={t('pleaseProvideReasonForRejection')}
                      className="w-full p-3 border border-gray-300 rounded-lg mb-4 h-32 resize-none"
                    />
                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleReject(request._id)}
                        className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
                      >
                        {t('reject')}
                      </button>
                      <button
                        onClick={() => {
                          setRejectingId(null);
                          setRejectReason('');
                        }}
                        className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
                      >
                        {t('cancel')}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DoctorRequests;
