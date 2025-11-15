import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, Hourglass, ArrowRight } from 'lucide-react';

const PaymentPending = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingId = location.state?.bookingId;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Payment Pending</h1>
          <p className="text-gray-600 mt-2">Your order has been created and is awaiting Instapay confirmation.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-2xl p-8 border border-gray-200 shadow-sm text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-yellow-100 flex items-center justify-center mb-4">
            <Hourglass className="w-8 h-8 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">We’re waiting for your payment</h2>
          <p className="text-gray-600 mb-6">
            Please complete the Instapay transfer. As soon as we receive confirmation, an admin will approve your order and you’ll be notified.
          </p>

          {bookingId && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-left mb-6">
              <p className="text-sm text-gray-500">Booking ID</p>
              <p className="font-mono text-gray-900">{bookingId}</p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
            >
              <CheckCircle className="w-5 h-5 mr-2" />
              Go to Home
            </button>
            <button
              onClick={() => navigate('/services')}
              className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Continue Browsing
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPending;





