import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { Hourglass, AlertCircle, CheckCircle } from 'lucide-react';

const POLL_INTERVAL_MS = 3000;

const WaitingForConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state?.bookingData;

  const [bookingId, setBookingId] = useState(location.state?.bookingId || null);
  // Bootstrap from localStorage if needed (prevents accidental re-creation on refresh)
  useEffect(() => {
    if (!bookingId) {
      try {
        const stored = localStorage.getItem('pendingBookingId');
        if (stored) setBookingId(stored);
      } catch {}
    }
  }, [bookingId]);
  const [status, setStatus] = useState('pending');
  const [error, setError] = useState('');
  const pollRef = useRef(null);

  // Track if we've attempted to create a booking to prevent duplicates
  const hasAttemptedCreation = useRef(false);

  // Create booking if we only have bookingData
  // IMPORTANT: This should only run once, and we check localStorage to prevent duplicates
  useEffect(() => {
    // Don't create if we already have a bookingId or if we've already attempted creation
    if (bookingId || hasAttemptedCreation.current) {
      return;
    }

    let cancelled = false;
    const createIfNeeded = async () => {
      try {
        // Check if a booking was already created (stored in localStorage)
        const existingPendingId = localStorage.getItem('pendingBookingId');
        if (existingPendingId) {
          // Booking already exists, use it instead of creating a new one
          console.log('📝 Using existing booking from localStorage:', existingPendingId);
          setBookingId(existingPendingId);
          hasAttemptedCreation.current = true;
          return;
        }

        // Only create if we have bookingData and haven't attempted yet
        if (bookingData && !hasAttemptedCreation.current) {
          hasAttemptedCreation.current = true; // Mark as attempted immediately to prevent duplicate calls
          
          console.log('📝 Creating new booking from WaitingForConfirmation...');
          const payload = {
            doctorId: bookingData.selectedDoctor?.id,
            service: bookingData.selectedService?.title,
            date: bookingData.selectedDate,
            time: bookingData.selectedTime,
            location: {
              address: bookingData.address,
              latitude: bookingData.userLocation?.latitude,
              longitude: bookingData.userLocation?.longitude,
              accuracy: bookingData.userLocation?.accuracy
            },
            patientDetails: bookingData.patientDetails
          };
          const resp = await api.post('/bookings', payload);
          const id = resp?.data?.booking?.id || resp?.data?.booking?._id;
          if (!cancelled && id) {
            console.log('✅ Booking created in WaitingForConfirmation:', id);
            setBookingId(id);
            try { localStorage.setItem('pendingBookingId', id); } catch {}
          }
        }
      } catch (e) {
        if (!cancelled) {
          // Reset the flag on error so user can retry
          hasAttemptedCreation.current = false;
          
          // Handle the specific error for pending booking
          const errorMsg = e?.response?.data?.error || e?.message || 'Failed to create booking';
          console.error('❌ Error creating booking in WaitingForConfirmation:', errorMsg);
          setError(errorMsg);
          setStatus('error');
          // If it's a pending booking error, show more helpful message
          if (errorMsg.includes('already have a pending booking')) {
            // The backend will return the error message, which is already user-friendly
          }
        }
      }
    };
    createIfNeeded();
    return () => { cancelled = true; };
  }, [bookingData, bookingId]);

  // Start polling when we have a bookingId
  useEffect(() => {
    if (!bookingId) return;
    const poll = async () => {
      try {
        // Primary: timer endpoint
        const resp = await api.get(`/bookings/${bookingId}/timer`);
        const timer = resp.data || {};
        if (timer.status && timer.status !== 'pending') {
          setStatus(timer.status);
          clearInterval(pollRef.current);
          // Clear pending booking ID from localStorage
          try { localStorage.removeItem('pendingBookingId'); } catch {}
          
          if (timer.status === 'accepted') {
            navigate('/booking-confirmation', { state: { existingBookingId: bookingId }, replace: true });
          } else if (timer.status === 'rejected' || timer.status === 'timeout') {
            // Redirect to home with sorry message
            navigate('/', { state: { bookingDeclined: true }, replace: true });
          }
          return;
        }

        // Fallback: booking details endpoint
        const details = await api.get(`/bookings/${bookingId}`);
        const statusNow = details?.data?.status;
        if (statusNow && statusNow !== 'pending') {
          setStatus(statusNow);
          clearInterval(pollRef.current);
          // Clear pending booking ID from localStorage
          try { localStorage.removeItem('pendingBookingId'); } catch {}
          
          if (statusNow === 'accepted') {
            navigate('/booking-confirmation', { state: { existingBookingId: bookingId }, replace: true });
          } else if (statusNow === 'rejected' || statusNow === 'timeout') {
            // Redirect to home with sorry message
            navigate('/', { state: { bookingDeclined: true }, replace: true });
          }
          return;
        }
        setStatus('pending');
      } catch (e) {
        // Non-fatal; keep polling but surface message once
        if (!error) setError(e?.response?.data?.error || e?.message || 'Polling failed');
      }
    };
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);
    // Run an immediate check
    poll();
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [bookingId]);

  const renderStatusNote = () => {
    if (status === 'pending') {
      return (
        <p className="text-gray-600 mt-3 max-w-xl mx-auto">
          Waiting for doctor's confirmation. Once confirmed, you will be automatically redirected to the payment page and receive an email with the payment link.
        </p>
      );
    }
    if (status === 'accepted') {
      return (
        <div className="flex items-center justify-center gap-2 text-green-700">
          <CheckCircle className="w-5 h-5" />
          <span>Confirmed. Redirecting to payment...</span>
        </div>
      );
    }
    if (status === 'rejected' || status === 'timeout') {
      return (
        <div className="flex items-center justify-center gap-2 text-amber-700">
          <AlertCircle className="w-5 h-5" />
          <span>
            {status === 'rejected' ? 'The doctor rejected your request.' : 'The request expired without a response.'} Please try another doctor or time.
          </span>
        </div>
      );
    }
    if (status === 'error') {
      return (
        <div className="flex items-center justify-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Waiting for Confirmation</h1>
          <p className="text-gray-600 mt-2">We notified the doctor about your request.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
          <div className="mx-auto w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center mb-6 animate-spin-slow">
            <Hourglass className="w-12 h-12 text-blue-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Waiting for doctor's confirmation</h2>
          <p className="text-gray-600">Once the doctor confirms, you will be sent an email.</p>

          <div className="mt-6">
            {renderStatusNote()}
          </div>

          {bookingId && (
            <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-left inline-block">
              <p className="text-sm text-gray-500">Request ID</p>
              <p className="font-mono text-gray-900">{bookingId}</p>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 3s linear infinite; }
      `}</style>
    </div>
  );
};

export default WaitingForConfirmation;


