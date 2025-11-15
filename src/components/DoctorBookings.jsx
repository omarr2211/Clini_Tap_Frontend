import React, { useState, useEffect } from 'react';
import { User, Calendar, Phone, Clock, MapPin, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';

const DoctorBookings = ({ onRefresh, refreshTrigger }) => {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [recordModal, setRecordModal] = useState({ open: false, booking: null });
  const [doctorNotes, setDoctorNotes] = useState('');
  const [prescription, setPrescription] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [previousPrescriptions, setPreviousPrescriptions] = useState([]);

  useEffect(() => {
    fetchDoctorBookings();
  }, []);

  // Refresh when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger) {
      fetchDoctorBookings();
    }
  }, [refreshTrigger]);


  const fetchDoctorBookings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bookings/doctor');
      setBookings(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching doctor bookings:', err);
      setError(t('failedToLoadBookings'));
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = (bookingId) => {
    setBookingToCancel(bookingId);
    setCancelReason('');
    setShowCancelModal(true);
  };

  const openRecordModal = (booking) => {
    setRecordModal({ open: true, booking });
    setDoctorNotes(booking?.medicalRecord?.doctorNotes || '');
    setPrescription(booking?.medicalRecord?.prescription || '');
    setAttachments(booking?.medicalRecord?.attachments || []);
    setPreviousPrescriptions(booking?.patientDetails?.previousPrescriptions || []);
  };

  const uploadFiles = async (files) => {
    if (!recordModal.booking) return;
    const form = new FormData();
    Array.from(files).forEach(f => form.append('files', f));
    const res = await api.post(`/bookings/${recordModal.booking._id}/record/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    setAttachments(prev => [...prev, ...res.data.files]);
  };

  const saveRecord = async () => {
    if (!recordModal.booking) return;
    await api.put(`/bookings/${recordModal.booking._id}/record`, {
      doctorNotes,
      prescription,
      attachments
    });
    alert(t('medicalRecordSaved'));
    setRecordModal({ open: false, booking: null });
    fetchDoctorBookings();
  };

  const confirmCancelBooking = async () => {
    if (!cancelReason.trim()) {
      alert(t('pleaseProvideReason'));
      return;
    }

    if (!bookingToCancel) return;

    try {
      
      
      // First, try the main cancellation endpoint
      const response = await api.put(`/bookings/${bookingToCancel}/cancel-by-doctor`, {
        reason: cancelReason
      });
      
      
      alert(`${t('bookingCancelledSuccessfully')} ${response.data.penalty.doctorBalance} EGP`);
      
      // Refresh all data
      fetchDoctorBookings(); // Refresh the bookings list
      
      // Close modal and reset state
      setShowCancelModal(false);
      setCancelReason('');
      setBookingToCancel(null);
      
      // Trigger wallet data refresh for all components
      window.dispatchEvent(new CustomEvent('walletDataUpdated'));
      
      // Force page refresh to update all data
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (err) {
      console.error('❌ Error cancelling booking:', err);
      console.error('❌ Error details:', err.response?.data);
      
      // Fallback: Try to update the booking status manually
      try {

        
        // Get current user info
        const userResponse = await api.get('/auth/me');
        const doctorId = userResponse.data._id;
        
        // Update doctor's fine balance directly
        const fineResponse = await api.patch(`/doctors/${doctorId}/fine`, { amount: 100 });
        
        
        // Update booking status to cancelled
        const bookingResponse = await api.put(`/bookings/${bookingId}`, { 
          status: 'cancelled',
          cancelledByDoctor: true,
          cancellationDate: new Date().toISOString()
        });
        
        
        alert(`${t('bookingCancelledSuccessfully')} ${fineResponse.data.fineBalance} EGP`);
        
        // Refresh data
        fetchDoctorBookings();
        fetchFineBalance();
        window.dispatchEvent(new CustomEvent('walletDataUpdated'));
        
        setTimeout(() => {
          window.location.reload();
        }, 1000);
        
      } catch (fallbackErr) {
        console.error('❌ Fallback also failed:', fallbackErr);
        alert(t('failedToCancelBookingFallback'));
      }
    }
  };

  const handleCompleteBooking = async (bookingId) => {
    try {
      await api.put(`/bookings/${bookingId}/complete`);
      alert(t('bookingCompletedSuccessfully'));
      fetchDoctorBookings(); // Refresh the list
    } catch (err) {
      console.error('Error completing booking:', err);
      if (err.response?.data?.error) {
        alert(err.response.data.error);
      } else {
        alert(t('failedToCompleteBooking'));
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted':
        return '✅';
      case 'completed':
        return '🎉';
      case 'cancelled':
        return '❌';
      default:
        return '❓';
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case 'accepted':
        return t('confirmed');
      case 'completed':
        return t('completed');
      case 'cancelled':
        return t('cancelled');
      default:
        return t('unknownStatus');
    }
  };

  const canComplete = (booking) => {
    if (booking.status !== 'accepted') return false;
    const now = new Date();
    const bookingDate = new Date(booking.date);
    return now >= bookingDate;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#135052]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">{error}</p>
        <button 
          onClick={fetchDoctorBookings}
          className="px-4 py-2 bg-[#135052] text-white rounded-lg hover:bg-[#0f3d42]"
        >
          {t('tryAgain')}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mt-6 mb-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">{t('myBookings')}</h2>
          <button 
            onClick={fetchDoctorBookings}
            className="px-4 py-2 bg-[#135052] text-white rounded-lg hover:bg-[#0f3d42] transition-colors duration-200"
          >
            {t('refresh')}
          </button>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('noBookingsFound')}</h3>
          <p className="text-gray-600">{t('noConfirmedBookings')}</p>
        </div>
      ) : (
        <div className="grid gap-5">
          {bookings.map((booking) => (
            <div key={booking._id} className="relative overflow-hidden rounded-2xl p-0 shadow-sm border border-[#ACC7C1] bg-gradient-to-br from-[#F0F7F6] to-[#EAF2F0]">
              <div className="h-1.5 w-full bg-gradient-to-r from-[#135052] via-[#4E8C86] to-[#ACC7C1]" />
              <div className="p-5 md:p-6">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-white/70 ring-1 ring-white/60 flex items-center justify-center text-xl text-[#135052]">
                      {getStatusIcon(booking.status)}
                    </div>
                    <div>
                      <h3 className="text-base md:text-lg font-semibold text-gray-900">
                        {booking.userId?.name || t('unknownPatient')}
                      </h3>
                      {booking.service && (
                        <p className="text-xs md:text-sm text-gray-600">{booking.service}</p>
                      )}
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full border text-xs md:text-sm font-medium shadow-sm backdrop-blur ${getStatusColor(booking.status)}`}>
                    {getStatusMessage(booking.status)}
                  </span>
                </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                <div className="bg-white/60 rounded-lg p-3 ring-1 ring-white/60">
                  <h4 className="font-medium text-gray-900 mb-1.5">{t('serviceDetails')}</h4>
                  <div className="space-y-1 text-sm text-gray-700">
                    <p><strong>{t('service')}:</strong> {booking.service}</p>
                    <p><strong>{t('date')}:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                    <p><strong>{t('time')}:</strong> {booking.time}</p>
                  </div>
                </div>
                
                {booking.location && (
                  <div className="bg-white/60 rounded-lg p-3 ring-1 ring-white/60">
                    <h4 className="font-medium text-gray-900 mb-1.5">{t('location')}</h4>
                    <div className="space-y-1 text-sm text-gray-700">
                      {(() => {
                        const { latitude, longitude, address } = booking.location || {};
                        const query = (latitude != null && longitude != null)
                          ? `${latitude},${longitude}`
                          : (address || '');
                        const mapsUrl = query
                          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
                          : null;
                        return (
                          <p>
                            <strong>{t('address')}:</strong> {address || t('notSpecified')}
                            {mapsUrl && (
                              <a href={mapsUrl} target="_blank" rel="noreferrer" className="ml-2 inline-flex items-center text-[#135052] underline">
                                <MapPin className="w-4 h-4 mr-1" />{t('openInMaps')}
                              </a>
                            )}
                          </p>
                        );
                      })()}
                      {booking.location.accuracy && (
                        <p><strong>{t('accuracy')}:</strong> {Math.round(booking.location.accuracy)}m</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Patient Details Section */}
              {booking.patientDetails && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-3">{t('patientInformation')}</h4>
                  <div className="rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-[#135052]" />
                          <span className="text-sm font-medium text-gray-700">{t('name')}:</span>
                          <span className="text-sm text-gray-900">{booking.patientDetails.patientName}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-[#135052]" />
                          <span className="text-sm font-medium text-gray-700">{t('age')}:</span>
                          <span className="text-sm text-gray-900">{booking.patientDetails.patientAge}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-[#135052]" />
                          <span className="text-sm font-medium text-gray-700">{t('gender')}:</span>
                          <span className="text-sm text-gray-900">{booking.patientDetails.patientGender}</span>
                        </div>
                        {/* Removed client phone */}
                      </div>
                      <div className="space-y-2">
                        {/* Removed client email */}
                        {booking.patientDetails.emergencyContact && (
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4 text-[#135052]" />
                            <span className="text-sm font-medium text-gray-700">{t('emergencyContact')}:</span>
                            <span className="text-sm text-gray-900">{booking.patientDetails.emergencyContact}</span>
                          </div>
                        )}
                        {booking.patientDetails.emergencyPhone && (
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4 text-[#135052]" />
                            <span className="text-sm font-medium text-gray-700">{t('emergencyPhone')}:</span>
                            <span className="text-sm text-gray-900">{booking.patientDetails.emergencyPhone}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Medical Information */}
                    <div className="mt-4 pt-4 border-t border-blue-200">
                      <h5 className="font-medium text-gray-900 mb-2">{t('medicalInformation')}</h5>
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm font-medium text-gray-700">{t('chiefComplaint')}:</span>
                          <p className="text-sm text-gray-900 mt-1 bg-white p-2 rounded border">
                            {booking.patientDetails.chiefComplaint}
                          </p>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-700">{t('symptoms')}:</span>
                          <p className="text-sm text-gray-900 mt-1 bg-white p-2 rounded border">
                            {booking.patientDetails.symptoms}
                          </p>
                        </div>
                        <div className="mt-3">
                          <span className="text-sm font-medium text-gray-700">{t('previousPrescriptions')}:</span>
                          {Array.isArray(booking.patientDetails.previousPrescriptions) && booking.patientDetails.previousPrescriptions.length > 0 ? (
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {booking.patientDetails.previousPrescriptions.map((f, idx) => {
                                const link = f.url || f.downloadUrl || f.webViewLink || f.webContentLink;
                                const label = f.originalName || f.filename || link || `${t('fileNumber')} ${idx + 1}`;
                                return link ? (
                                  <a key={idx} href={link} target="_blank" rel="noreferrer" className="text-sm text-[#135052] underline break-all">
                                    {label}
                                  </a>
                                ) : (
                                  <span key={idx} className="text-sm text-gray-600 break-all">{label}</span>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500 mt-1">{t('noneProvided')}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {booking.notes && (
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-2">{t('patientNotes')}</h4>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    {booking.notes}
                  </p>
                </div>
              )}

              {booking.status === 'accepted' && (
                <div className="flex flex-col md:flex-row md:justify-end gap-3">
                  <button
                    onClick={() => handleCompleteBooking(booking._id)}
                    disabled={!canComplete(booking)}
                    className="w-full md:w-auto bg-[#135052] text-white py-2.5 px-4 rounded-lg hover:bg-[#0f3d42] disabled:bg-gray-400 disabled:cursor-not-allowed shadow-sm"
                  >
                    {canComplete(booking) ? `✅ ${t('completeService')}` : `⏰ ${t('cannotCompleteYet')}`}
                  </button>
                  <button
                    onClick={() => handleCancelBooking(booking._id)}
                    className="w-full md:w-auto bg-red-600 text-white py-2.5 px-4 rounded-lg hover:bg-red-700 shadow-sm"
                  >
                    ❌ {t('cancelBooking')}
                  </button>
                  <button
                    onClick={() => openRecordModal(booking)}
                    className="w-full md:w-auto bg-green-600 text-white py-2.5 px-4 rounded-lg hover:bg-green-700 shadow-sm"
                  >
                    📝 {t('addMedicalRecord')}
                  </button>
                </div>
              )}

              {booking.status === 'accepted' && !canComplete(booking) && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                  <h4 className="font-medium text-yellow-900 mb-2">⚠️ {t('cannotCompleteYetTitle')}</h4>
                  <p className="text-sm text-yellow-700">
                    {t('cannotCompleteYetMessage')} {new Date(booking.date).toLocaleDateString()}
                  </p>
                </div>
              )}

              {booking.cancelledByDoctor && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
                  <h4 className="font-medium text-red-900 mb-2">❌ {t('cancelledByDoctor')}</h4>
                  <p className="text-sm text-red-700">
                    {t('cancelledByDoctorMessage')}
                  </p>
                  {booking.cancellationDate && (
                    <p className="text-xs text-red-600 mt-2">
                      {t('cancelledOn')} {new Date(booking.cancellationDate).toLocaleString()}
                    </p>
                  )}
                </div>
              )}

              {/* Removed response/request timestamps under each card */}
            </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancel Booking Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('cancelBooking')}</h3>
            <p className="text-gray-600 mb-4">{t('pleaseProvideCancellationReason')}</p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('cancellationReason')} <span className="text-red-500">*</span>
              </label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder={t('enterCancellationReason')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows={4}
                required
              />
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelReason('');
                  setBookingToCancel(null);
                }}
                className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                {t('cancel')}
              </button>
              <button
                onClick={confirmCancelBooking}
                disabled={!cancelReason.trim()}
                className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {t('confirmCancellation')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Medical Record Modal */}
      {recordModal.open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('medicalRecord')}</h3>
            <div className="space-y-4">
              {/* Patient uploaded prescriptions (read-only) */}
              {previousPrescriptions?.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('previousPrescriptionsFromPatient')}</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {previousPrescriptions.map((f, idx) => (
                      <a key={idx} href={f.url} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline break-all">
                        {f.originalName || f.filename || f.url}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('doctorNotes')}</label>
                <textarea value={doctorNotes} onChange={(e) => setDoctorNotes(e.target.value)} rows={4} className="w-full border border-gray-300 rounded-lg p-3"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('prescription')}</label>
                <textarea value={prescription} onChange={(e) => setPrescription(e.target.value)} rows={3} className="w-full border border-gray-300 rounded-lg p-3"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('attachments')}</label>
                <input type="file" multiple onChange={(e) => uploadFiles(e.target.files)} />
                <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {attachments.map((f, idx) => (
                    <a key={idx} href={f.url} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline break-all">{f.originalName || f.filename}</a>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button onClick={() => setRecordModal({ open: false, booking: null })} className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400">{t('cancel')}</button>
              <button onClick={saveRecord} className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700">{t('save')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorBookings;
