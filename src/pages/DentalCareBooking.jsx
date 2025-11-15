import React, { useState, useContext, useEffect } from 'react';
import { saveDraft, getDraft } from '../api/users';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { useTranslation } from 'react-i18next';
import { createDentalCareRequest, getUserDentalRequests, cancelDentalRequest } from '../api/dentalCare';
import { getUserPromoCodes } from '../api/promoCode';
import { 
  MapPin, 
  User, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Gift, 
  X,
  Phone,
  MessageCircle,
  Timer,
  Loader2,
  Stethoscope,
  Zap,
  Star
} from 'lucide-react';
import MapLocationPicker from '../components/MapLocationPicker';
import { requestUserLocation, GeolocationRequestStatus } from '../utils/geolocation';

const DentalCareBooking = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { showSuccess, showError, showInfo, showWarning } = useNotification();
  const { t, isRTL } = useTranslation();
  
  // Service selection state
  const [selectedServices, setSelectedServices] = useState({
    diagnosis: true, // Obligatory
    scalingPolishing: false,
    whitening: false,
    other: false
  });

  const [formData, setFormData] = useState({
    preferredDate: '',
    preferredTime: '',
    notes: '',
    checkupDetails: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [userLocation, setUserLocation] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationPermission, setLocationPermission] = useState(null);
  const [manualAddress, setManualAddress] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualLocationInput, setManualLocationInput] = useState('');
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  
  // Load saved draft on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await getDraft('dentalCareDraft');
        const draft = res.data?.data;
        if (draft && typeof draft === 'object') {
          if (draft.selectedServices) setSelectedServices(prev => ({ ...prev, ...draft.selectedServices }));
          if (draft.formData) setFormData(prev => ({ ...prev, ...draft.formData }));
          if (draft.manualAddress) setManualAddress(draft.manualAddress);
          if (draft.userLocation) setUserLocation(draft.userLocation);
          if (draft.appliedPromoCode) setAppliedPromoCode(draft.appliedPromoCode);
        }
      } catch (error) {
        // Silently handle authentication errors
        if (error.response?.status !== 403) {
          console.log('Draft loading failed (optional feature):', error.message);
        }
      }
    })();
  }, []);

  // Promo code state
  const [promoCodes, setPromoCodes] = useState([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const [appliedPromoCode, setAppliedPromoCode] = useState(null);
  const [promoCodeInput, setPromoCodeInput] = useState('');

  // Persist draft on change
  useEffect(() => {
    const draft = { selectedServices, formData, manualAddress, userLocation, appliedPromoCode };
    saveDraft('dentalCareDraft', draft).catch((error) => {
      // Silently handle authentication errors
      if (error.response?.status !== 403) {
        console.log('Draft saving failed (optional feature):', error.message);
      }
    });
  }, [selectedServices, formData, manualAddress, userLocation, appliedPromoCode]);

  // Request tracking
  const [currentRequest, setCurrentRequest] = useState(null);
  const [requestTimer, setRequestTimer] = useState(null);
  const [userRequests, setUserRequests] = useState([]);

  // Service prices
  const servicePrices = {
    diagnosis: 1200,
    scalingPolishing: 2500,
    whitening: 10000
  };

  // Load user's promo codes when component mounts
  useEffect(() => {
    if (user && user._id) {
      loadUserPromoCodes();
      loadUserRequests();
    }
  }, [user]);

  // Calculate total price
  const calculateTotalPrice = () => {
    let total = 0;
    if (selectedServices.diagnosis) total += servicePrices.diagnosis;
    if (selectedServices.scalingPolishing) total += servicePrices.scalingPolishing;
    if (selectedServices.whitening) total += servicePrices.whitening;
    
    // Apply promo code discount
    if (appliedPromoCode) {
      total = Math.max(0, total - appliedPromoCode.amount);
    }
    
    return total;
  };

     // Get selected services list
   const getSelectedServicesList = () => {
     const services = [];
     if (selectedServices.diagnosis) services.push(t('dentalDiagnosis'));
     if (selectedServices.scalingPolishing) services.push(t('scalingPolishing'));
     if (selectedServices.whitening) services.push(t('teethWhitening'));
     if (selectedServices.other) services.push(t('otherServices'));
     return services;
   };

  // Load user's available promo codes
  const loadUserPromoCodes = async () => {
    try {
      setLoadingPromos(true);
      const response = await getUserPromoCodes(user?._id);
      setPromoCodes(response.promoCodes || []);
    } catch (error) {
      console.error('Error loading promo codes:', error);
    } finally {
      setLoadingPromos(false);
    }
  };

  // Load user's dental care requests
  const loadUserRequests = async () => {
    try {
      const response = await getUserDentalRequests();
      setUserRequests(response.data || []);
    } catch (error) {
      console.error('Error loading user requests:', error);
    }
  };

  // Apply promo code
  const applyPromoCode = () => {
    if (!promoCodeInput.trim()) {
      showError('Please enter a promo code');
      return;
    }

    const promoCode = promoCodes.find(promo => 
      promo.code.toLowerCase() === promoCodeInput.toLowerCase() && 
      promo.status === 'active'
    );

    if (promoCode) {
      setAppliedPromoCode(promoCode);
      setPromoCodeInput('');
      showSuccess(`Promo code applied! ${promoCode.amount} EGP discount`);
    } else {
      showError('Invalid or inactive promo code');
    }
  };

  // Remove applied promo code
  const removePromoCode = () => {
    setAppliedPromoCode(null);
    showInfo('Promo code removed');
  };

  // Permission-aware location with accuracy validation and improvement
  const handleUseCurrentLocation = async () => {
    if (!('geolocation' in navigator)) {
      showError('Geolocation is not supported by your browser');
      return;
    }

    const ACCEPTABLE_ACCURACY_M = 150;
    setIsRequestingLocation(true);
    setLocationPermission('requesting');

    const result = await requestUserLocation({
      highAccuracyOptions: { enableHighAccuracy: true, timeout: 45000, maximumAge: 0 },
      lowAccuracyOptions: { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    });

    setIsRequestingLocation(false);

    if (
      result.status === GeolocationRequestStatus.GRANTED ||
      result.status === GeolocationRequestStatus.LOW_ACCURACY
    ) {
      const { latitude, longitude, accuracy } = result.coords;
      setUserLocation({ latitude, longitude, accuracy });
      setManualAddress(`GPS Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
      setLocationPermission('granted');
      setShowLocationModal(false);

      if (accuracy <= ACCEPTABLE_ACCURACY_M) {
        showInfo(`Location captured. Accuracy ≈ ${Math.round(accuracy)}m`);
      } else {
        showWarning(
          `Low precision fix (~${Math.round(
            accuracy,
          )}m). You can continue or drop a pin on the map for better accuracy.`,
        );
      }
      return;
    }

    if (result.status === GeolocationRequestStatus.BLOCKED) {
      setLocationPermission('denied');
      setShowManualInput(true);
      showWarning(result.message || 'Location is blocked. Enable it in your browser settings and try again.');
      return;
    }

    if (result.status === GeolocationRequestStatus.UNSUPPORTED) {
      setLocationPermission('denied');
      setShowManualInput(true);
      showError(result.message);
      return;
    }

    setLocationPermission('denied');
    setShowManualInput(true);
    showWarning(result.message || 'Could not get your location. Please enter your address manually.');
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
         if (!formData.preferredDate) {
       newErrors.preferredDate = t('dateRequired');
     }
     
     if (!formData.preferredTime) {
       newErrors.preferredTime = t('timeRequired');
     }
     
     if (!manualAddress.trim()) {
       newErrors.address = t('addressRequired');
     }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Submit dental care request
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (!user || !user._id) {
      showError('Please log in to create a dental care request.');
      return;
    }

    setIsLoading(true);
    try {
      const requestData = {
        date: formData.preferredDate,
        time: formData.preferredTime,
        services: getSelectedServicesList(),
        totalAmount: calculateTotalPrice(),
        notes: formData.notes,
        checkupDetails: formData.checkupDetails,
        location: userLocation,
        promoCode: appliedPromoCode?.code || null,
        selectedServices: selectedServices
      };

      const response = await createDentalCareRequest(requestData);
      
      setCurrentRequest(response.request);
      showSuccess('Dental care request sent successfully! Available doctors will be notified.');
      
      // Start timer for the request
      startRequestTimer(response.request.id);
      
             // Reset form
       setFormData({
         preferredDate: '',
         preferredTime: '',
         notes: '',
         checkupDetails: ''
       });
             setSelectedServices({
         diagnosis: true,
         scalingPolishing: false,
         whitening: false,
         other: false
       });
      setAppliedPromoCode(null);
      saveDraft('dentalCareDraft', null).catch((error) => {
        // Silently handle authentication errors
        if (error.response?.status !== 403) {
          console.log('Draft clearing failed (optional feature):', error.message);
        }
      });
      
      // Reload user requests
      loadUserRequests();
      
    } catch (error) {
      console.error('Error creating dental care request:', error);
      showError(error.error || 'Failed to create dental care request');
    } finally {
      setIsLoading(false);
    }
  };

  // Start timer for request
  const startRequestTimer = (requestId) => {
    const timer = setInterval(async () => {
      try {
        const response = await getUserDentalRequests();
        const requests = response.data || [];
        const currentReq = requests.find(req => req._id === requestId);
        
        if (currentReq) {
          if (currentReq.status === 'accepted') {
            clearInterval(timer);
            setCurrentRequest(currentReq);
            showSuccess(`Request accepted by Dr. ${currentReq.acceptedByDoctor?.name}!`);
          } else if (currentReq.status === 'expired') {
            clearInterval(timer);
            setCurrentRequest(currentReq);
            showWarning('Request expired. No doctors accepted within the time limit.');
          }
        }
      } catch (error) {
        console.error('Error checking request status:', error);
      }
    }, 5000); // Check every 5 seconds

    setRequestTimer(timer);
  };

  // Cancel current request
  const cancelCurrentRequest = async () => {
    if (!currentRequest || currentRequest.status !== 'pending') return;

    try {
      await cancelDentalRequest(currentRequest._id);
      setCurrentRequest(null);
      if (requestTimer) {
        clearInterval(requestTimer);
        setRequestTimer(null);
      }
      showSuccess('Request cancelled successfully');
      loadUserRequests();
    } catch (error) {
      showError('Failed to cancel request');
    }
  };

  // Format time for display
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
                 {/* Header */}
         <div className="text-center mb-8">
           <h1 className="text-3xl font-bold text-gray-900 mb-2">
             {t('dentalCareServices')}
           </h1>
           <p className="text-gray-600">
             {t('dentalCareSubtitle')}
           </p>
         </div>

         {/* Disclaimer Box */}
         <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
           <div className="flex items-start space-x-3">
             <div className="w-5 h-5 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
               <AlertTriangle className="w-3 h-3 text-yellow-600" />
             </div>
             <div>
               <h3 className="text-sm font-medium text-yellow-800 mb-1">{t('howItWorks')}</h3>
               <p className="text-sm text-yellow-700">
                 {t('howItWorksDescription')}
               </p>
             </div>
           </div>
         </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Service Selection */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
                         <h2 className="text-xl font-bold text-gray-900 mb-6">{t('selectServices')}</h2>
            
            {/* Obligatory Diagnosis Service */}
            <div className="mb-6">
              <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <Stethoscope className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                                         <h3 className="font-medium text-gray-900">{t('dentalDiagnosis')}</h3>
                     <p className="text-sm text-gray-600">{t('dentalDiagnosisDesc')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">{servicePrices.diagnosis} EGP</div>
                                     <div className="text-xs text-gray-500">{t('obligatory')}</div>
                </div>
              </div>
            </div>

            {/* Optional Add-on Services */}
            <div className="space-y-4">
                             <h3 className="text-lg font-medium text-gray-900">{t('additionalServices')}</h3>
              
              {/* Scaling & Polishing */}
              <div className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedServices.scalingPolishing 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={selectedServices.scalingPolishing}
                      onChange={(e) => setSelectedServices({
                        ...selectedServices,
                        scalingPolishing: e.target.checked
                      })}
                      className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <Zap className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                                             <h3 className="font-medium text-gray-900">{t('scalingPolishing')}</h3>
                       <p className="text-sm text-gray-600">{t('scalingPolishingDesc')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">{servicePrices.scalingPolishing} EGP</div>
                  </div>
                </div>
              </div>

                             {/* Whitening */}
               <div className={`p-4 border rounded-lg cursor-pointer transition-all ${
                 selectedServices.whitening 
                   ? 'border-purple-500 bg-purple-50' 
                   : 'border-gray-200 hover:border-gray-300'
               }`}>
                 <div className="flex items-center justify-between">
                   <div className="flex items-center space-x-3">
                     <input
                       type="checkbox"
                       checked={selectedServices.whitening}
                       onChange={(e) => setSelectedServices({
                         ...selectedServices,
                         whitening: e.target.checked
                       })}
                       className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                     />
                     <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                       <Star className="w-5 h-5 text-purple-600" />
                     </div>
                     <div>
                                                <h3 className="font-medium text-gray-900">{t('teethWhitening')}</h3>
                         <p className="text-sm text-gray-600">{t('teethWhiteningDesc')}</p>
                     </div>
                   </div>
                   <div className="text-right">
                     <div className="text-lg font-bold text-purple-600">{servicePrices.whitening} EGP</div>
                   </div>
                 </div>
               </div>

               {/* Other Services */}
               <div className={`p-4 border rounded-lg cursor-pointer transition-all ${
                 selectedServices.other 
                   ? 'border-orange-500 bg-orange-50' 
                   : 'border-gray-200 hover:border-gray-300'
               }`}>
                 <div className="flex items-center justify-between">
                   <div className="flex items-center space-x-3">
                     <input
                       type="checkbox"
                       checked={selectedServices.other}
                       onChange={(e) => setSelectedServices({
                         ...selectedServices,
                         other: e.target.checked
                       })}
                       className="w-5 h-5 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                     />
                     <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                       <FileText className="w-5 h-5 text-orange-600" />
                     </div>
                     <div>
                                                <h3 className="font-medium text-gray-900">{t('otherServices')}</h3>
                         <p className="text-sm text-gray-600">{t('otherServicesDesc')}</p>
                     </div>
                   </div>
                   <div className="text-right">
                                            <div className="text-lg font-bold text-orange-600">{t('contactUs')}</div>
                   </div>
                 </div>
               </div>
            </div>

            {/* Total Price */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between text-lg font-bold text-gray-900">
                                 <span>{t('totalAmount')}:</span>
                <span>{calculateTotalPrice()} EGP</span>
              </div>
              {appliedPromoCode && (
                <div className="mt-2 text-sm text-green-600">
                                     {t('discountApplied')}: -{appliedPromoCode.amount} EGP
                </div>
              )}
            </div>
          </div>

          {/* Appointment Details & Location */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
                         <h2 className="text-xl font-bold text-gray-900 mb-6">{t('appointmentDetails')}</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                         {t('preferredDate')}
                  </label>
                  <input
                    type="date"
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({...formData, preferredDate: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.preferredDate ? 'border-red-500' : 'border-gray-300'
                    }`}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.preferredDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.preferredDate}</p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                                         {t('preferredTime')}
                  </label>
                  <select
                    value={formData.preferredTime}
                    onChange={(e) => setFormData({...formData, preferredTime: e.target.value})}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.preferredTime ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                                         <option value="">{t('preferredTime')}</option>
                                         <option value="09:00">{t('time9AM')}</option>
                     <option value="10:00">{t('time10AM')}</option>
                     <option value="11:00">{t('time11AM')}</option>
                     <option value="12:00">{t('time12PM')}</option>
                     <option value="13:00">{t('time1PM')}</option>
                     <option value="14:00">{t('time2PM')}</option>
                     <option value="15:00">{t('time3PM')}</option>
                     <option value="16:00">{t('time4PM')}</option>
                     <option value="17:00">{t('time5PM')}</option>
                  </select>
                  {errors.preferredTime && (
                    <p className="text-red-500 text-sm mt-1">{errors.preferredTime}</p>
                  )}
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                                       {t('address')}
                </label>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={isRequestingLocation}
                    className={`w-full px-4 py-3 rounded-lg flex items-center justify-center space-x-2 ${
                      isRequestingLocation
                        ? 'bg-blue-300 cursor-not-allowed text-white'
                        : 'bg-blue-600 text-white hover:bg-blue-700 transition-colors'
                    }`}
                  >
                    <MapPin className="w-5 h-5" />
                    <span>{isRequestingLocation ? 'Requesting…' : t('shareMyLocation')}</span>
                  </button>
                  {locationPermission === 'denied' && (
                    <p className="text-sm text-amber-600">
                      Enable location for this site in your browser settings or enter the address manually below.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowMapPicker(true)}
                    className="w-full px-4 py-3 bg-white border border-gray-200 text-gray-800 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    {t('setOnMap') || 'Set on Map'}
                  </button>
                  
                  <div className="text-center">
                                         <span className="text-gray-500">{t('or')}</span>
                  </div>
                  
                  <input
                    type="text"
                                         placeholder={t('enterAddressManually')}
                    value={manualAddress}
                    onChange={(e) => setManualAddress(e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.address ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.address && (
                    <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                  )}
                </div>
              </div>

              {/* Checkup Details */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                                       {t('dentalConcerns')}
                </label>
                <textarea
                  value={formData.checkupDetails}
                  onChange={(e) => setFormData({...formData, checkupDetails: e.target.value})}
                                       placeholder={t('dentalConcernsPlaceholder')}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                                       {t('additionalNotes')}
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                                       placeholder={t('additionalNotesPlaceholder')}
                  rows={2}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Promo Code */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                                       {t('promoCode')}
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                                         placeholder={t('promoCodePlaceholder')}
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value)}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={applyPromoCode}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                                         {t('apply')}
                  </button>
                </div>
                
                {appliedPromoCode && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Gift className="w-5 h-5 text-green-600" />
                      <span className="text-green-800">
                        {appliedPromoCode.amount} EGP discount applied
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={removePromoCode}
                      className="text-green-600 hover:text-green-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                                         <span>{t('sendingRequest')}</span>
                  </>
                ) : (
                  <>
                                         <span>{t('sendDentalCareRequest')}</span>
                  </>
                )}
              </button>
            </form>
          </div>
                 </div>
 
         {/* Current Request Status */}
          <div className="space-y-6">
            {/* Current Request */}
            {currentRequest && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                                 <h3 className="text-lg font-bold text-gray-900 mb-4">{t('currentRequestStatus')}</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                                         <span className="text-sm text-gray-600">{t('status')}:</span>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      currentRequest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      currentRequest.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {currentRequest.status.charAt(0).toUpperCase() + currentRequest.status.slice(1)}
                    </span>
                  </div>

                  {currentRequest.status === 'pending' && currentRequest.remainingTimeSeconds > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{t('timeRemaining')}:</span>
                      <div className="flex items-center space-x-2">
                        <Timer className="w-4 h-4 text-red-500" />
                        <span className="text-red-600 font-mono">
                          {formatTime(currentRequest.remainingTimeSeconds)}
                        </span>
                      </div>
                    </div>
                  )}

                  {currentRequest.status === 'accepted' && currentRequest.acceptedByDoctor && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <span className="font-medium text-green-800">{t('requestAccepted')}</span>
                      </div>
                      <p className="text-green-700">
                                                 Dr. {currentRequest.acceptedByDoctor.name} {t('requestAcceptedDesc')}
                      </p>
                      <div className="mt-3 flex space-x-2">
                        <button className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                          <Phone className="w-4 h-4" />
                                                     <span>{t('callDoctor')}</span>
                        </button>
                        <button className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700">
                          <MessageCircle className="w-4 h-4" />
                                                     <span>{t('whatsapp')}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {currentRequest.status === 'pending' && (
                    <button
                      onClick={cancelCurrentRequest}
                      className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      {t('cancelRequest')}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Recent Requests */}
            {userRequests.length > 0 && (
              <div className="bg-white rounded-2xl shadow-lg p-6">
                                 <h3 className="text-lg font-bold text-gray-900 mb-4">{t('recentRequests')}</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {userRequests.slice(0, 5).map((request) => (
                    <div key={request._id} className="border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-900">
                          {new Date(request.date).toLocaleDateString()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          request.status === 'accepted' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{request.time}</p>
                      {request.acceptedByDoctor && (
                        <p className="text-sm text-green-600">
                                                     {t('acceptedBy')} Dr. {request.acceptedByDoctor.name}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {showMapPicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full p-4">
            <h3 className="text-lg font-semibold mb-3">{t('selectLocationOnMap') || 'Select Location on Map'}</h3>
            <MapLocationPicker
              initialLat={userLocation?.latitude || 30.0444}
              initialLng={userLocation?.longitude || 31.2357}
              onConfirm={({ lat, lng }) => {
                setUserLocation({ latitude: lat, longitude: lng, accuracy: 50 });
                setShowMapPicker(false);
                showSuccess('Location set from map.');
              }}
              onCancel={() => setShowMapPicker(false)}
              height={420}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default DentalCareBooking;
