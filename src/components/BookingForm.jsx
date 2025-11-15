import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { createBooking } from '../api/wallet';
import { getDoctorAvailability } from '../api/doctor';
import { getUserPromoCodes, usePromoCode } from '../api/promoCode';
import { MapPin, Calendar, Clock, User, Phone, FileText, AlertTriangle, CheckCircle, XCircle, Gift, X, MessageCircle, HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const BookingForm = ({ bookingData, onClose }) => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    preferredDate: '',
    preferredTime: '',
    notes: '',
    checkupDetails: '',
    // isInstantCheckup: false - HIDDEN FOR NOW
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [promoCodes, setPromoCodes] = useState([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const [appliedPromoCode, setAppliedPromoCode] = useState(null);

  const { selectedDoctor, selectedService, userLocation, address, googleMapsLink } = bookingData || {};

  // Load booking modal draft
  useEffect(() => {
    try {
      const raw = localStorage.getItem('normalBookingDraft');
      if (raw) {
        const draft = JSON.parse(raw);
        if (draft && typeof draft === 'object') {
          if (draft.formData) setFormData(prev => ({ ...prev, ...draft.formData }));
          if (draft.appliedPromoCode) setAppliedPromoCode(draft.appliedPromoCode);
        }
      }
    } catch {}
  }, []);

  // Persist draft on change
  useEffect(() => {
    const draft = { formData, appliedPromoCode };
    try { localStorage.setItem('normalBookingDraft', JSON.stringify(draft)); } catch {}
  }, [formData, appliedPromoCode]);

  // Load user's promo codes when component mounts
  useEffect(() => {
    if (user && user._id) {
      loadUserPromoCodes();
    }
  }, [user]);

  // Load user's available promo codes (pending and active)
  const loadUserPromoCodes = async () => {
    if (!user?._id || !token) {
      return;
    }
    
    setLoadingPromos(true);
    try {
      console.log('🔍 Loading promo codes for user:', user._id);
      const response = await getUserPromoCodes(user._id);
      console.log('🔍 API Response:', response);
      
      // Check if response has the expected structure
      const promoCodesArray = response.promoCodes || response || [];
      console.log('🔍 Promo codes array:', promoCodesArray);
      
      // Show both pending and active promo codes
      const availablePromos = promoCodesArray.filter(promo => 
        promo.status === 'pending' || promo.status === 'active'
      ) || [];
      console.log('🔍 Available promos:', availablePromos);
      
      setPromoCodes(availablePromos);
    } catch (error) {
      console.error('Error loading promo codes:', error);
      console.error('Error details:', error.response?.data);
      setPromoCodes([]);
    } finally {
      setLoadingPromos(false);
    }
  };



  // Remove applied promo code
  const handleRemovePromoCode = () => {
    setAppliedPromoCode(null);
  };

  // Check doctor availability for selected date
  const checkDoctorAvailability = async (date) => {
    if (!selectedDoctor?._id || !date) {
      setAvailabilityStatus(null);
      return;
    }

    console.log('🔍 Checking availability for doctor:', selectedDoctor._id, selectedDoctor.name);
    setIsCheckingAvailability(true);
    try {
      const response = await getDoctorAvailability(selectedDoctor._id);
      const availability = response.data.availability;
      
      console.log('🔍 Availability data:', availability);
      console.log('🔍 Response structure:', response);
      
      // Get day of week from date
      const selectedDate = new Date(date);
      const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      const dayOfWeek = dayNames[selectedDate.getDay()];
      
      // Check if doctor is available on this day
      const dayAvailability = availability.availability[dayOfWeek];
      const isAvailable = availability.isAvailable && dayAvailability && dayAvailability.available;
      
      setAvailabilityStatus({
        isAvailable,
        dayOfWeek: dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1),
        message: isAvailable 
          ? `Dr. ${selectedDoctor.name} is available on ${dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1)}`
          : `Dr. ${selectedDoctor.name} is not available on ${dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1)}. Please choose another day.`
      });
    } catch (error) {
      console.error('Error checking availability:', error);
      setAvailabilityStatus({
        isAvailable: false,
        message: t('unableToCheckAvailability')
      });
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.preferredDate) {
      newErrors.preferredDate = t('dateRequired');
    }
    
    if (!formData.preferredTime) {
      newErrors.preferredTime = t('timeRequired');
    }

    // Check availability
    if (availabilityStatus && !availabilityStatus.isAvailable) {
              newErrors.preferredDate = t('selectedDateNotAvailable');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Check if user is logged in
    if (!user || !user._id) {
      alert(t('pleaseLoginToCreateBooking'));
      return;
    }

    // Check if doctor and service are selected
    if (!selectedDoctor || !selectedDoctor._id) {
      alert(t('pleaseSelectDoctorFirst'));
      return;
    }

    if (!selectedService || !selectedService.title) {
      alert(t('pleaseSelectServiceFirst'));
      return;
    }

    setIsLoading(true);
    try {


      const bookingPayload = {
        doctorId: selectedDoctor._id,
        service: selectedService.title,
        date: formData.preferredDate,
        time: formData.preferredTime,
        notes: formData.notes,
        location: userLocation,
        checkupDetails: formData.checkupDetails,
        // isInstantCheckup: formData.isInstantCheckup, - HIDDEN FOR NOW
        promoCode: appliedPromoCode?.code || null
      };



      const response = await createBooking(bookingPayload);
      

      
      alert(`Booking created successfully! Email notification sent to Dr. ${selectedDoctor.name}`);
      try { localStorage.removeItem('normalBookingDraft'); } catch {}
      onClose();
      navigate('/');
    } catch (error) {
      console.error('Error creating booking:', error);
      
      let errorMessage = t('failedToCreateBooking');
      
      if (error.response?.status === 401) {
                  errorMessage = t('authenticationFailed');
      } else if (error.response?.status === 404) {
                  errorMessage = t('doctorOrServiceNotFound');
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Check availability when date changes
    if (name === 'preferredDate' && value) {
      checkDoctorAvailability(value);
    }
  };

  if (!selectedDoctor || !selectedService) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full mx-4">
          <div className="p-6">
            <div className="text-center mb-6">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">{t('missingInformation')}</h3>
              <p className="text-gray-600 mb-4">{t('pleaseSelectDoctorAndService')}</p>
            </div>

            {/* Customer Service Help Panel */}
            <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-4 mb-6">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <HelpCircle className="w-6 h-6 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Need Help Booking?
                  </h3>
                  <p className="text-sm text-gray-600 mb-3">
                    Can't book or don't know how? Our customer service team is here to help!
                  </p>
                  
                  {/* WhatsApp Contact Button */}
                  <div className="mb-4">
                    <a
                      href="https://wa.me/201044225388?text=Hello, I need help with booking an appointment. I can't complete the booking process."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Contact Customer Service</span>
                    </a>
                  </div>

                  {/* Quick Booking Steps */}
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-900 mb-2">Quick Booking Steps:</h4>
                    <ol className="text-xs text-gray-600 space-y-1">
                      <li className="flex items-start space-x-2">
                        <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">1</span>
                        <span>Select your preferred date and time</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">2</span>
                        <span>Add any special notes or requirements</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">3</span>
                        <span>Apply any available promotions</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">4</span>
                        <span>Click "Confirm Booking" to complete</span>
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={onClose}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
                          <h2 className="text-2xl font-bold text-gray-900">{t('bookAppointment')}</h2>
            <p className="text-gray-600">{t('completeYourBookingDetails')}</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Customer Service Help Panel */}
          <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl p-4 mb-6">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <HelpCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Need Help Booking?
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  Can't book or don't know how? Our customer service team is here to help!
                </p>
                
                {/* WhatsApp Contact Button */}
                <div className="mb-4">
                  <a
                    href="https://wa.me/201044225388?text=Hello, I need help with booking an appointment. I can't complete the booking process."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Contact Customer Service</span>
                  </a>
                </div>

                {/* Quick Booking Steps */}
                <div className="bg-white rounded-lg p-3 border border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Quick Booking Steps:</h4>
                  <ol className="text-xs text-gray-600 space-y-1">
                    <li className="flex items-start space-x-2">
                      <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">1</span>
                      <span>Select your preferred date and time</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">2</span>
                      <span>Add any special notes or requirements</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">3</span>
                      <span>Apply any available promotions</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="flex-shrink-0 w-4 h-4 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">4</span>
                      <span>Click "Confirm Booking" to complete</span>
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Doctor & Service Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-3">{t('bookingSummary')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                                      <p className="text-sm text-gray-600">{t('doctor')}</p>
                  <p className="font-medium">{selectedDoctor.name}</p>
                  <p className="text-sm text-blue-600">{selectedDoctor.specialty}</p>
                </div>
                <div>
                                      <p className="text-sm text-gray-600">{t('service')}</p>
                  <p className="font-medium">{selectedService.title}</p>
                  <p className="text-sm text-gray-500">{selectedService.description}</p>
                </div>
              </div>
            </div>

            {/* Location Info */}
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-3">
                <MapPin className="w-5 h-5 text-green-600" />
                                    <h3 className="font-semibold text-gray-900">{t('visitLocation')}</h3>
              </div>
                                  <p className="text-sm text-gray-600 mb-2">{t('address')}:</p>
              <p className="font-medium text-gray-900">{address}</p>
              {googleMapsLink && (
                <a
                  href={googleMapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm mt-2"
                >
                  <MapPin className="w-4 h-4" />
                                        <span>{t('viewOnGoogleMaps')}</span>
                </a>
              )}
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-2" />
                  {t('preferredDate')} *
                </label>
                <input
                  type="date"
                  name="preferredDate"
                  value={formData.preferredDate}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.preferredDate ? 'border-red-300' : 'border-gray-300'
                  }`}
                />
                {errors.preferredDate && <p className="text-red-500 text-sm mt-1">{errors.preferredDate}</p>}
                
                {/* Availability Status */}
                {isCheckingAvailability && (
                  <div className="flex items-center space-x-2 mt-2 text-blue-600">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                          <span className="text-sm">{t('checkingAvailability')}</span>
                  </div>
                )}
                
                {availabilityStatus && !isCheckingAvailability && (
                  <div className={`flex items-center space-x-2 mt-2 p-2 rounded-lg ${
                    availabilityStatus.isAvailable 
                      ? 'bg-green-50 text-green-700 border border-green-200' 
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}>
                    {availabilityStatus.isAvailable ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    <span className="text-sm font-medium">{availabilityStatus.message}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock className="w-4 h-4 inline mr-2" />
                  {t('preferredTime')} *
                </label>
                <select
                  name="preferredTime"
                  value={formData.preferredTime}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.preferredTime ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select a time</option>
                  <option value="08:00">8:00 AM</option>
                  <option value="09:00">9:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="12:00">12:00 PM</option>
                  <option value="13:00">1:00 PM</option>
                  <option value="14:00">2:00 PM</option>
                  <option value="15:00">3:00 PM</option>
                  <option value="16:00">4:00 PM</option>
                  <option value="17:00">5:00 PM</option>
                  <option value="18:00">6:00 PM</option>
                  <option value="19:00">7:00 PM</option>
                  <option value="20:00">8:00 PM</option>
                  <option value="21:00">9:00 PM</option>
                  <option value="22:00">10:00 PM</option>
                </select>
                {errors.preferredTime && <p className="text-red-500 text-sm mt-1">{errors.preferredTime}</p>}
              </div>
            </div>

            {/* Emergency Booking */}
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="isEmergency"
                name="isEmergency"
                checked={formData.isEmergency}
                onChange={handleInputChange}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="isEmergency" className="text-sm font-medium text-gray-700">
                                  {t('emergencyBooking')}
              </label>
            </div>

            {/* Emergency Details */}
            {formData.isEmergency && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <AlertTriangle className="w-4 h-4 inline mr-2" />
                  {t('emergencyDetails')}
                </label>
                <textarea
                  name="emergencyDetails"
                  value={formData.emergencyDetails}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                      placeholder={t('describeEmergencySituation')}
                />
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileText className="w-4 h-4 inline mr-2" />
                {t('notes')}
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder={t('specialRequirementsNotes')}
              />
            </div>

            {/* Promotions Section */}
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="flex items-center space-x-2 mb-4">
                <Gift className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-gray-900">{t('applyPromotion')}</h3>
              </div>
              
              {appliedPromoCode ? (
                <div className="bg-white p-4 rounded-lg border border-purple-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2 mb-1">
                        <Gift className="w-4 h-4 text-purple-600" />
                        <span className="font-semibold text-gray-900">
                          {appliedPromoCode.discountType === 'percentage' 
                            ? `${appliedPromoCode.discountPercentage}% OFF`
                            : `EGP ${appliedPromoCode.amount} OFF`
                          }
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{appliedPromoCode.reason}</p>
                      <p className="text-xs text-gray-500 font-mono mt-1">Code: {appliedPromoCode.code}</p>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromoCode}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  {loadingPromos ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm text-gray-600 ml-2">{t('loadingPromotions')}</span>
                    </div>
                  ) : promoCodes.length > 0 ? (
                    <div className="space-y-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {t('availablePromotions')}:
                      </label>
                      <div className="text-xs text-gray-500 mb-2">
                        💡 Pending promotions need to be claimed first. Active promotions can be used immediately.
                      </div>
                      
                      {/* Individual Promotion Cards */}
                      <div className="space-y-3 max-h-60 overflow-y-auto">
                        {promoCodes.map((promo) => (
                          <div
                            key={promo._id}
                            className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                              promo.status === 'pending'
                                ? 'bg-yellow-50 border-yellow-200 hover:border-yellow-300'
                                : 'bg-green-50 border-green-200 hover:border-green-300'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                                        <div className="flex items-center space-x-2 mb-1">
                          <Gift className={`w-4 h-4 ${
                            promo.status === 'pending' ? 'text-yellow-600' : 'text-green-600'
                          }`} />
                          <span className="font-semibold text-gray-900">
                            {promo.discountType === 'percentage' 
                              ? `${promo.discountPercentage}% OFF`
                              : `EGP ${promo.amount} OFF`
                            }
                          </span>
                                  <span className={`text-xs px-2 py-1 rounded-full ${
                                    promo.status === 'pending'
                                      ? 'bg-yellow-200 text-yellow-800'
                                      : 'bg-green-200 text-green-800'
                                  }`}>
                                    {promo.status === 'pending' ? t('pending') : t('active')}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600 mb-1">{promo.reason}</p>
                                <p className="text-xs text-gray-500">
                                  Expires: {new Date(promo.expiresAt).toLocaleDateString()}
                                </p>
                                {promo.code && (
                                  <p className="text-xs text-gray-400 font-mono mt-1">
                                    {t('code')}: {promo.code}
                                  </p>
                                )}
                              </div>
                              <div className="ml-4">
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      if (promo.status === 'pending') {
                                        // Claim the promotion first
                                        await claimPromoCode(promo._id);
                                        // Update the promo status locally
                                        setPromoCodes(prev => prev.map(p => 
                                          p._id === promo._id ? { ...p, status: 'active' } : p
                                        ));
                                        // Set as applied promotion
                                        setAppliedPromoCode({ ...promo, status: 'active' });
                                      } else {
                                        // Apply active promotion directly
                                        setAppliedPromoCode(promo);
                                      }
                                    } catch (error) {
                                      console.error('Error claiming/applying promotion:', error);
                                      alert(t('failedToClaimApplyPromotion'));
                                    }
                                  }}
                                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                                    promo.status === 'pending'
                                      ? 'bg-yellow-600 text-white hover:bg-yellow-700 hover:scale-105'
                                      : 'bg-green-600 text-white hover:bg-green-700 hover:scale-105'
                                  }`}
                                >
                                  {promo.status === 'pending' ? t('claimApply') : t('apply')}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <Gift className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-500">No active promotions available</p>
                      <p className="text-xs text-gray-400 mt-1">Check your dashboard for available promotions</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-lg hover:from-blue-700 hover:to-green-600 transition-all duration-200 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Booking...</span>
                  </>
                ) : (
                  <>
                    <Calendar className="w-4 h-4" />
                    <span>Confirm Booking</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
