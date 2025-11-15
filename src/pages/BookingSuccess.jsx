import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, ArrowRight } from 'lucide-react';

const BookingSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingId = location.state?.bookingId || new URLSearchParams(window.location.search).get('bookingId');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Thank you for choosing CliniTap</h1>
          <p className="text-gray-600 mt-2">Your booking has been submitted successfully.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="bg-white rounded-2xl p-10 border border-gray-200 shadow-sm text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">We’ve received your request</h2>
          <p className="text-gray-600">We’ll notify you with updates. You can return to the home page now.</p>

          {bookingId && (
            <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-left inline-block">
              <p className="text-sm text-gray-500">Reference</p>
              <p className="font-mono text-gray-900">{bookingId}</p>
            </div>
          )}

          <div className="mt-8">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center justify-center px-5 py-3 rounded-lg bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
            >
              Go to Home
              <ArrowRight className="w-5 h-5 ml-2" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccess;




