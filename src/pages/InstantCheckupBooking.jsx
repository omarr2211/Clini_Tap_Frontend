import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Phone, MapPin, Clock, User, MessageCircle } from 'lucide-react';
import { getAllDoctors } from '../api/doctor';
import { createBooking } from '../api/booking';

const InstantCheckupBooking = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { t } = useTranslation();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [checkupDetails, setCheckupDetails] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  useEffect(() => {
    loadAvailableDoctors();
  }, []);

  const loadAvailableDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const response = await getAllDoctors();
      // Filter for available doctors (you can add instant checkup availability logic)
      const availableDoctors = response.data.filter(doctor => doctor.availability);
      setDoctors(availableDoctors);
    } catch (error) {
      console.error('Error loading doctors:', error);
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleInstantCheckupBooking = async () => {
    if (!selectedDoctor || !checkupDetails.trim()) {
      alert(t('pleaseSelectDoctorAndDescribeSymptoms'));
      return;
    }

    setIsLoading(true);
    try {
      const bookingData = {
        doctorId: selectedDoctor._id,
        serviceId: 'instant-checkup', // You can create an instant checkup service
        date: new Date().toISOString(),
        time: 'ASAP',
        checkupDetails: checkupDetails,
        isInstantCheckup: true
      };

      const response = await createBooking(bookingData);
      
      if (response.success) {
        alert(t('instantCheckupBookingCreated'));
        navigate('/');
      }
    } catch (error) {
      console.error('Error creating instant check-up booking:', error);
      alert(t('failedToCreateInstantCheckup'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirectCall = (phoneNumber) => {
    if (window.confirm(`Call ${phoneNumber} directly?`)) {
      window.open(`tel:${phoneNumber}`, '_self');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <AlertTriangle className="w-16 h-16 text-[#135052] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('instantCheckupServices')}</h2>
          <p className="text-gray-600 mb-6">{t('pleaseLoginToAccessInstantCheckup')}</p>
          
          {/* Direct Instant Check-up Contacts for Non-Authenticated Users */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">{t('directContactOptions')}</h3>
            <div className="space-y-3">
              
              <button
                onClick={() => handleDirectCall('010000000')}
                className="w-full p-3 bg-[#ACC7C1]/20 border border-[#ACC7C1]/40 rounded-lg hover:bg-[#ACC7C1]/30 transition-colors text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">🏥</span>
                    <div>
                      <p className="font-medium text-gray-800">{t('websiteName')} Instant Check-up</p>
                      <p className="text-sm text-gray-600">{t('quickMedicalConsultation')}</p>
                    </div>
                  </div>
                  <p className="font-bold text-[#135052]">010000000</p>
                </div>
              </button>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => window.location.href = '/login'}
                className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 px-4 rounded-lg font-medium hover:from-[#135052]/90 hover:to-[#ACC7C1]/90 transition-all duration-200"
              >
                {t('logInForFullInstantCheckupServices')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-8 rounded-2xl mb-8 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">⚡ {t('instantMedicalCheckup')}</h1>
              <p className="text-[#ACC7C1]">{t('quickMedicalConsultationAvailable')}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-[#ACC7C1]">{t('patient')}: {user?.name || 'N/A'}</p>
              <p className="text-sm text-[#ACC7C1]">{t('phone')}: {user?.phone || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Instant Check-up Alert */}
        <div className="bg-[#ACC7C1]/20 border border-[#ACC7C1]/40 rounded-xl p-6 mb-8">
          <div className="flex items-start">
            <AlertTriangle className="w-6 h-6 text-[#135052] mt-1 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-[#135052] mb-2">{t('instantCheckupProtocol')}</h3>
              <ul className="text-[#135052]/80 space-y-1 text-sm">
                <li>• {t('forImmediateMedicalAttention')}</li>
                <li>• {t('forQuickConsultation')}</li>
                <li>• {t('instantCheckupBookingsPrioritized')}</li>
                <li>• {t('doctorsWillCallBack')}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Instant Check-up Booking Form */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <MessageCircle className="w-5 h-5 mr-2 text-[#135052]" />
              {t('instantCheckupBooking')}
            </h2>

            {/* Doctor Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {t('selectAvailableDoctor')}
              </label>
              {loadingDoctors ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#135052] mx-auto"></div>
                  <p className="text-sm text-gray-500 mt-2">{t('loadingAvailableDoctors')}</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {doctors.map((doctor) => (
                    <button
                      key={doctor._id}
                      onClick={() => setSelectedDoctor(doctor)}
                      className={`w-full p-4 border rounded-lg text-left transition-all duration-200 ${
                        selectedDoctor?._id === doctor._id
                          ? 'border-[#135052] bg-[#ACC7C1]/20'
                          : 'border-gray-200 hover:border-[#135052]/60 hover:bg-[#ACC7C1]/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-800">Dr. {doctor.name}</p>
                          <p className="text-sm text-gray-600">{doctor.specialty}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            {t('available')}
                          </span>
                          <Phone className="w-4 h-4 text-gray-400" />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Check-up Details */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                {t('describeYourSymptoms')}
              </label>
              <textarea
                value={checkupDetails}
                onChange={(e) => setCheckupDetails(e.target.value)}
                placeholder={t('symptomsPlaceholder')}
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent resize-none"
                rows="4"
              />
            </div>

            {/* Submit Button */}
            <button
              onClick={handleInstantCheckupBooking}
              disabled={isLoading || !selectedDoctor || !checkupDetails.trim()}
              className={`w-full py-4 px-6 rounded-lg font-medium transition-all duration-200 ${
                isLoading || !selectedDoctor || !checkupDetails.trim()
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] hover:from-[#135052]/90 hover:to-[#ACC7C1]/90 text-white shadow-lg hover:shadow-xl'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  {t('creatingInstantCheckupBooking')}
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  {t('requestInstantCheckup')}
                </div>
              )}
            </button>
          </div>

          {/* Direct Contact Options */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <Phone className="w-5 h-5 mr-2 text-[#135052]" />
              {t('directContactOptions')}
            </h2>

            <div className="space-y-4">
              {/* Clinitap Instant Check-up */}
              <button
                onClick={() => handleDirectCall('010000000')}
                className="w-full p-4 bg-[#ACC7C1]/20 border border-[#ACC7C1]/40 rounded-lg hover:bg-[#ACC7C1]/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="text-2xl mr-3">🏥</span>
                    <div className="text-left">
                      <p className="font-medium text-gray-800">{t('websiteName')} Instant Check-up</p>
                      <p className="text-sm text-gray-600">{t('quickMedicalConsultation')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#135052]">010000000</p>
                    <p className="text-xs text-gray-500">24/7</p>
                  </div>
                </div>
              </button>


            </div>

            {/* Patient Info */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-medium text-gray-800 mb-2 flex items-center">
                <User className="w-4 h-4 mr-2" />
                {t('patientInformation')}
              </h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>{t('name')}:</strong> {user.name}</p>
                <p><strong>{t('phone')}:</strong> {user.phone}</p>
                <p><strong>{t('address')}:</strong> {user.buildingNo} {user.apartmentNo}, {user.streetName}</p>
                {user.emergencyContact && (
                  <p><strong>{t('additionalPhoneNumber')}:</strong> {user.emergencyContact}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstantCheckupBooking;
