import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import api from '../api/axios';
import { getUserRequests } from '../api/booking';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  CreditCard, 
  Smartphone, 
  CheckCircle,
  Phone,
  Mail
} from 'lucide-react';

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  
  // Phone number validation function
  const validatePhoneNumber = (phone) => {
    if (!phone) return false;
    // Remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Check if phone starts with valid prefixes
    const validPrefixes = ['010', '011', '012', '015', '10', '11', '12', '15'];
    
    // Check if phone starts with any valid prefix
    return validPrefixes.some(prefix => cleanPhone.startsWith(prefix));
  };
  const { showSuccess, showError } = useNotification();
  
  const bookingData = location.state?.bookingData;
  const existingBookingId = location.state?.existingBookingId || new URLSearchParams(window.location.search).get('bookingId');
  const [existingBooking, setExistingBooking] = useState(null);
  
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasCreatedBooking, setHasCreatedBooking] = useState(false);
  const [instapayDetails, setInstapayDetails] = useState({
    phoneNumber: '',
    username: ''
  });
  const getPromoKey = (p) => p?._id || p?.code || `${p?.amount}-${p?.reason}`;
  
  // Promotions state
  const [promotions, setPromotions] = useState([]);
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [isLoadingPromos, setIsLoadingPromos] = useState(false);
  const [hasPendingBooking, setHasPendingBooking] = useState(false);
  const [pendingBookingInfo, setPendingBookingInfo] = useState(null);

  // Check for pending bookings on component mount
  useEffect(() => {
    const checkPendingBookings = async () => {
      try {
        const response = await getUserRequests();
        const pendingRequests = response.data || [];
        // Filter for truly pending (not rejected or timeout) bookings
        const activePending = pendingRequests.filter(req => req.status === 'pending');
        
        if (activePending.length > 0) {
          setHasPendingBooking(true);
          setPendingBookingInfo(activePending[0]); // Get the most recent one
        }
      } catch (error) {
        // Silently fail - backend will catch it anyway
        console.error('Error checking pending bookings:', error);
      }
    };
    
    // Only check if we're creating a new booking (not viewing an existing one)
    if (!existingBookingId && bookingData) {
      checkPendingBookings();
    }
  }, [existingBookingId, bookingData]);

  // Price resolution: existing booking price if present; else doctor price; else 1500
  const rawDoctorPrice = (typeof bookingData?.selectedDoctor?.price === 'number'
    ? bookingData?.selectedDoctor?.price
    : bookingData?.selectedDoctor?.doctorprice);
  const servicePrice = Number(existingBooking?.price || rawDoctorPrice) > 0 
    ? Number(existingBooking?.price || rawDoctorPrice) 
    : 1500;
  const discount = appliedPromo?.amount || 0;
  const totalAfterDiscount = Math.max(0, servicePrice - discount);

  useEffect(() => {
    const loadPromos = async () => {
      try {
        setIsLoadingPromos(true);
        const userId = JSON.parse(atob((localStorage.getItem('token') || '').split('.')[1] || 'e30='))?.id;
        if (!userId) return;
        
        // Fetch user data directly to get promotions array
        const resp = await api.get(`/auth/me`);
        const user = resp.data;
        const userPromotions = user?.promotions || [];
        
        // Also try the merged endpoint as fallback
        try {
          const promoResp = await api.get(`/users/${userId}/promotions`);
          const promoData = promoResp.data;
          const mergedPromos = promoData?.promotions || [];
          
          // Combine both sources, prioritizing user.promotions
          const allPromos = [...userPromotions, ...mergedPromos];
          setPromotions(allPromos);
        } catch (e) {
          // Fallback to just user promotions
          setPromotions(userPromotions);
        }
      } catch (e) {
        console.error('Failed to load promotions', e);
        setPromotions([]);
      } finally {
        setIsLoadingPromos(false);
      }
    };
    loadPromos();
  }, []);

  // If arriving with an existing booking id (from email or auto-redirect), clear any pending flag
  useEffect(() => {
    if (existingBookingId) {
      try { localStorage.removeItem('pendingBookingId'); } catch {}
    }
  }, [existingBookingId]);

  // Load existing booking details if coming from acceptance/email link
  useEffect(() => {
    const fetchExisting = async () => {
      if (!existingBookingId) return;
      try {
        const resp = await api.get(`/bookings/${existingBookingId}`);
        setExistingBooking(resp.data);
      } catch (e) {
        console.error('Failed to load booking details', e);
      }
    };
    fetchExisting();
  }, [existingBookingId]);
  
  const paymentMethods = [
    {
      id: 'instapay',
      name: 'Instapay',
      description: 'Pay instantly with Instapay for quick and secure transactions',
      icon: <CreditCard className="w-6 h-6" />,
      color: 'bg-green-500',
      available: true
    },
    {
      id: 'card',
      name: 'Credit/Debit Card',
      description: 'Pay securely with your card',
      icon: <CreditCard className="w-6 h-6" />,
      color: 'bg-blue-500',
      available: true
    },
    {
      id: 'mobile',
      name: 'Mobile Payment',
      description: 'Pay via mobile wallet (Vodafone Cash, Orange Money)',
      icon: <Smartphone className="w-6 h-6" />,
      color: 'bg-purple-500',
      available: true
    }
  ];

  const handlePaymentMethodSelect = (methodId) => {
    setSelectedPaymentMethod(methodId);
    // Clear Instapay details when switching payment methods
    if (methodId !== 'instapay') {
      setInstapayDetails({ phoneNumber: '', username: '' });
    }
  };

  const handleConfirmBooking = async () => {
    // Prevent double submission
    if (isProcessing || hasCreatedBooking) {
      return;
    }

    if (!selectedPaymentMethod) {
      showError('Please select a payment method');
      return;
    }

    // Validate Instapay details if Instapay is selected
    if (selectedPaymentMethod === 'instapay') {
      if (!instapayDetails.phoneNumber.trim()) {
        showError('Please enter your Instapay phone number');
        return;
      }
      if (!validatePhoneNumber(instapayDetails.phoneNumber)) {
        showError('Phone number must start with 010, 011, 012, 015, 10, 11, 12, or 15');
        return;
      }
      if (!instapayDetails.username.trim()) {
        showError('Please enter your Instapay username');
        return;
      }
    }

    // If we already have an accepted booking, skip creating and proceed
    if (existingBookingId) {
      setIsProcessing(true);
      try {
        if (selectedPaymentMethod === 'instapay') {
          navigate('/payment-pending', { state: { bookingId: existingBookingId } });
        } else if (selectedPaymentMethod === 'card' || selectedPaymentMethod === 'mobile') {
          // Initiate Paymob payment for card or mobile wallet
          try {
            // Store booking ID for redirect handling
            localStorage.setItem('paymobBookingId', existingBookingId);
            const { initiatePaymobPayment } = await import('../api/payment');
            const paymentType = selectedPaymentMethod === 'mobile' ? 'mobile' : 'card';
            const response = await initiatePaymobPayment(existingBookingId, paymentType);
            if (response.data?.paymentUrl) {
              // Redirect to Paymob payment page
              window.location.href = response.data.paymentUrl;
            } else {
              showError('Failed to initiate payment. Please try again.');
              localStorage.removeItem('paymobBookingId');
            }
          } catch (paymentError) {
            console.error('Payment initiation error:', paymentError);
            showError(paymentError.response?.data?.error || 'Failed to initiate payment. Please try again.');
            localStorage.removeItem('paymobBookingId');
            setIsProcessing(false);
          }
        } else {
          navigate('/booking-success', { state: { bookingId: existingBookingId } });
        }
      } finally {
        // Only set processing to false if not redirecting to Paymob (card or mobile)
        if (selectedPaymentMethod !== 'card' && selectedPaymentMethod !== 'mobile') {
          setIsProcessing(false);
        }
      }
      return;
    }

    if (!bookingData) {
      showError('No booking data found. Please go back and try again.');
      return;
    }

    if (!bookingData.selectedDoctor || !bookingData.selectedService || !bookingData.patientDetails) {
      showError('Incomplete booking data. Please go back and complete all steps.');
      return;
    }

    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
      showError('You must be logged in to create a booking. Please log in and try again.');
      navigate('/login');
      return;
    }

    // Check if user already has a pending booking
    if (hasPendingBooking && pendingBookingInfo) {
      showError('You already have a pending booking request. Please wait for the doctor to respond (accept or reject) before creating a new booking.');
      navigate('/dashboard');
      return;
    }

    setIsProcessing(true);
    setHasCreatedBooking(true);
    
    try {
      // Create booking request with patient details
      const bookingRequest = {
        doctorId: bookingData.selectedDoctor.id,
        service: bookingData.selectedService.title,
        date: bookingData.selectedDate,
        time: bookingData.selectedTime,
        location: {
          address: bookingData.address,
          latitude: bookingData.userLocation?.latitude,
          longitude: bookingData.userLocation?.longitude,
          accuracy: bookingData.userLocation?.accuracy
        },
        patientDetails: bookingData.patientDetails,
        paymentMethod: selectedPaymentMethod,
        instapayDetails: selectedPaymentMethod === 'instapay' ? instapayDetails : null,
        status: selectedPaymentMethod === 'instapay' ? 'pending_payment' : 'pending_confirmation',
        totalAmount: totalAfterDiscount,
        promoCode: appliedPromo?.code || null
      };

      console.log('Creating booking request:', bookingRequest);
      console.log('Booking data structure:', {
        selectedDoctor: bookingData.selectedDoctor,
        selectedService: bookingData.selectedService,
        patientDetails: bookingData.patientDetails,
        selectedDate: bookingData.selectedDate,
        selectedTime: bookingData.selectedTime
      });

      // Send booking request to backend using configured API instance
      const response = await api.post('/bookings', bookingRequest);
      const result = response.data;
      console.log('✅ Booking created successfully:', result);
      
      // Store booking ID in localStorage IMMEDIATELY to prevent duplicate creation
      const createdBookingId = result?.booking?.id || result?.booking?._id || result?.id || result?._id;
      if (createdBookingId) {
        try {
          localStorage.setItem('pendingBookingId', createdBookingId);
          console.log('💾 Stored booking ID in localStorage:', createdBookingId);
        } catch (e) {
          console.error('Failed to store booking ID:', e);
        }
      } else {
        console.warn('⚠️ No booking ID found in response:', result);
      }
      
      showSuccess('Booking request sent successfully! The doctor will respond within 5 minutes.');
      
      // Small delay to ensure localStorage is set before navigation
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (selectedPaymentMethod === 'instapay') {
        navigate('/payment-pending', { state: { bookingId: createdBookingId } });
      } else {
        // Navigate to success page after successful booking
        navigate('/booking-success', { state: { bookingId: createdBookingId } });
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      
      // Reset hasCreatedBooking on error so user can retry
      setHasCreatedBooking(false);
      
      // Handle specific API errors
      if (error.response) {
        const errorMessage = error.response.data?.error || error.response.data?.message || 'Server error occurred';
        console.error('API Error Response:', error.response.data);
        showError(`Booking failed: ${errorMessage}`);
      } else if (error.request) {
        console.error('Network Error:', error.request);
        showError('Network error. Please check your connection and try again.');
      } else {
        console.error('Error:', error.message);
        showError(error.message || 'Failed to create booking. Please try again.');
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBack = () => {
    if (bookingData?.selectedService) {
      navigate('/doctor-selection', { state: { selectedService: bookingData?.selectedService } });
    } else {
      navigate('/dashboard');
    }
  };

  // Show error page if no booking data and not linked to existing booking
  if (!bookingData && !existingBooking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Booking Data Found</h1>
          <p className="text-gray-600 mb-6">Please go back and complete the booking process.</p>
          <button
            onClick={() => navigate('/services')}
            className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
          >
            Back to Services
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Confirm Your Booking</h1>
              <p className="text-gray-600">Review your appointment details and choose payment method</p>
            </div>
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Warning banner if user has pending booking */}
        {hasPendingBooking && pendingBookingInfo && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <Clock className="h-5 w-5 text-yellow-400" />
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-yellow-800">
                  You have a pending booking request
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    You already have a pending booking for <strong>{pendingBookingInfo.service}</strong> on{' '}
                    {new Date(pendingBookingInfo.date).toLocaleDateString()} at {pendingBookingInfo.time}.
                  </p>
                  <p className="mt-1">
                    Please wait for the doctor to respond (accept or reject) before creating a new booking.
                  </p>
                </div>
                <div className="mt-3">
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="text-sm font-medium text-yellow-800 hover:text-yellow-900 underline"
                  >
                    View your pending requests →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Booking Details */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span>Appointment Details</span>
              </h2>
              
              <div className="space-y-4">
                {/* Doctor Info */}
                <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <div className="w-16 h-16 bg-gradient-to-br from-[#135052] to-[#ACC7C1] rounded-full flex items-center justify-center">
                    <span className="text-white text-xl font-bold">
                      {(existingBooking?.doctorId?.name || bookingData?.selectedDoctor?.name || 'DR').split(' ').map(n => n[0]).join('').toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{existingBooking?.doctorId?.name || bookingData?.selectedDoctor?.name}</h3>
                    <p className="text-blue-600 font-medium">{bookingData?.selectedDoctor?.specialty}</p>
                    <div className="flex items-center space-x-1 mt-1">
                      <span className="text-yellow-400">★</span>
                      <span className="text-gray-600 text-sm">{bookingData?.selectedDoctor?.rating || 4.5}</span>
                    </div>
                  </div>
                </div>

                {/* Service Info */}
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-semibold text-gray-900">{existingBooking?.service || bookingData?.selectedService?.title}</h4>
                    <p className="text-gray-600 text-sm">{bookingData?.selectedService?.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-[#135052]">EGP {existingBooking?.price || servicePrice}</p>
                  </div>
                </div>

                {/* Appointment Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Date</p>
                      <p className="font-semibold text-gray-900">
                        {new Date(existingBooking?.date || bookingData?.selectedDate).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Time</p>
                      <p className="font-semibold text-gray-900">{existingBooking?.time || bookingData?.selectedTime}</p>
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start space-x-3 p-4 border border-gray-200 rounded-lg">
                  <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Location</p>
                    <p className="font-semibold text-gray-900">{bookingData?.address || existingBooking?.location?.address}</p>
                    {bookingData?.googleMapsLink && (
                      <a 
                        href={bookingData?.googleMapsLink} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 text-sm hover:underline"
                      >
                        View on Google Maps
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-6">
            {/* Promotions */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Promotions</h2>
              {isLoadingPromos ? (
                <p className="text-gray-600">Loading promotions...</p>
              ) : promotions.length === 0 ? (
                <p className="text-gray-600">No promotions available.</p>
              ) : (
                <div className="space-y-3">
                  {promotions.map((promo) => (
                    <div key={getPromoKey(promo)} className={`p-4 border rounded-lg flex items-center justify-between ${getPromoKey(appliedPromo) === getPromoKey(promo) ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}>
                      <div>
                        <p className="font-semibold text-gray-900">EGP {promo.amount} off</p>
                        {promo.reason && <p className="text-gray-600 text-sm">{promo.reason}</p>}
                        {promo.expiresAt && <p className="text-gray-500 text-xs mt-1">Expires: {new Date(promo.expiresAt).toLocaleDateString('en-GB')}</p>}
                      </div>
                      {getPromoKey(appliedPromo) === getPromoKey(promo) ? (
                        <button
                          onClick={() => setAppliedPromo(null)}
                          className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            if (appliedPromo) {
                              showError('You can only use one promotion per booking. Remove the current one to change.');
                              return;
                            }
                            setAppliedPromo(promo);
                          }}
                          disabled={!!appliedPromo}
                          className={`px-3 py-2 text-sm rounded-lg ${appliedPromo ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white hover:from-[#0f3d42] hover:to-[#9bb3ad]'}`}
                        >
                          Apply
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {appliedPromo && (
                <p className="text-green-700 text-sm mt-3">Applied: EGP {appliedPromo.amount} off</p>
              )}
            </div>

            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Choose Payment Method</h2>
              
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    onClick={() => handlePaymentMethodSelect(method.id)}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedPaymentMethod === method.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-lg ${method.color} text-white`}>
                        {method.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{method.name}</h3>
                        <p className="text-gray-600 text-sm">{method.description}</p>
                      </div>
                      {selectedPaymentMethod === method.id && (
                        <CheckCircle className="w-6 h-6 text-blue-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Instapay Details Form */}
              {selectedPaymentMethod === 'instapay' && (
                <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Instapay Details</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 text-sm">+20</span>
                        </div>
                        <input
                          type="tel"
                          value={instapayDetails.phoneNumber}
                          onChange={(e) => setInstapayDetails(prev => ({ ...prev, phoneNumber: e.target.value }))}
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                          placeholder={t('enterYourPhoneNumber')}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Instapay Username *
                      </label>
                      <input
                        type="text"
                        value={instapayDetails.username}
                        onChange={(e) => setInstapayDetails(prev => ({ ...prev, username: e.target.value }))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        placeholder={t('enterYourInstapayUsername')}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Payment Summary */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Service Fee</span>
                  <span className="font-semibold">EGP {servicePrice}</span>
                </div>
                {appliedPromo && (
                  <div className="flex justify-between text-green-700">
                    <span>Promotion</span>
                    <span>- EGP {appliedPromo.amount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform Fee</span>
                  <span className="font-semibold">EGP 0</span>
                </div>
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-lg font-bold text-[#135052]">EGP {totalAfterDiscount}</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={handleConfirmBooking}
                disabled={!selectedPaymentMethod || isProcessing || hasCreatedBooking}
                className="w-full mt-6 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-4 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Confirm Booking</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
