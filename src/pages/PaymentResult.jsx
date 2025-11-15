import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { checkPaymentStatus } from '../api/payment';
import { useNotification } from '../contexts/NotificationContext';

const PaymentResult = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { showSuccess, showError } = useNotification();
  const [status, setStatus] = useState('checking');
  const [bookingId, setBookingId] = useState(null);

  useEffect(() => {
    const processPaymentResult = async () => {
      // Get booking ID from URL params (Paymob might send it back)
      const id = searchParams.get('bookingId') || searchParams.get('merchant_order_id');
      
      if (!id) {
        // Try to get from localStorage if user came from our payment initiation
        const storedId = localStorage.getItem('paymobBookingId');
        if (storedId) {
          setBookingId(storedId);
          localStorage.removeItem('paymobBookingId');
        } else {
          setStatus('error');
          showError('Unable to identify booking. Please contact support.');
          return;
        }
      } else {
        setBookingId(id);
      }

      // Check payment status from backend
      try {
        const response = await checkPaymentStatus(id);
        const paymentStatus = response.data?.paymentStatus;
        
        if (paymentStatus === 'paid') {
          setStatus('success');
          showSuccess('Payment successful! Your booking is confirmed.');
          // Redirect to dashboard after 3 seconds
          setTimeout(() => {
            navigate('/dashboard');
          }, 3000);
        } else {
          setStatus('pending');
          // Keep checking for a bit in case callback hasn't processed yet
          setTimeout(async () => {
            try {
              const retryResponse = await checkPaymentStatus(id);
              if (retryResponse.data?.paymentStatus === 'paid') {
                setStatus('success');
                showSuccess('Payment successful! Your booking is confirmed.');
                setTimeout(() => {
                  navigate('/dashboard');
                }, 3000);
              } else {
                setStatus('pending');
              }
            } catch (e) {
              setStatus('pending');
            }
          }, 5000);
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        setStatus('error');
        showError('Unable to verify payment status. Please check your dashboard or contact support.');
      }
    };

    processPaymentResult();
  }, [searchParams, navigate, showSuccess, showError]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
          {status === 'checking' && (
            <>
              <div className="mx-auto w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Processing Payment</h2>
              <p className="text-gray-600">Please wait while we verify your payment...</p>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Payment Successful!</h2>
              <p className="text-gray-600 mb-6">Your booking has been confirmed. Redirecting to dashboard...</p>
              {bookingId && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-left mb-6">
                  <p className="text-sm text-gray-500">Booking ID</p>
                  <p className="font-mono text-gray-900">{bookingId}</p>
                </div>
              )}
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
              >
                Go to Dashboard
              </button>
            </>
          )}

          {status === 'pending' && (
            <>
              <div className="mx-auto w-20 h-20 rounded-full bg-yellow-100 flex items-center justify-center mb-6">
                <Loader2 className="w-10 h-10 text-yellow-600 animate-spin" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Payment Pending</h2>
              <p className="text-gray-600 mb-6">We're still processing your payment. Please check your dashboard for updates.</p>
              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
              >
                Go to Dashboard
              </button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="mx-auto w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
                <XCircle className="w-10 h-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Payment Failed</h2>
              <p className="text-gray-600 mb-6">We couldn't verify your payment. Please try again or contact support.</p>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => navigate('/services')}
                  className="w-full bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-all"
                >
                  Try Again
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentResult;

