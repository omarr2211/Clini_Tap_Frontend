import React, { useState, useContext, useEffect, useRef } from 'react';
import { Phone, X, AlertTriangle } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';

const InstantCheckupButton = () => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const { user } = useContext(AuthContext);
  const buttonRef = useRef(null);

  // Close panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (buttonRef.current && !buttonRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isExpanded]);

  const instantCheckupNumbers = [
            { name: `${t('websiteName')} Instant Check-up`, number: '01044225388', icon: '🏥' }
  ];

  const handleInstantCheckupCall = (number, name) => {
    setIsCalling(true);
    
    // Simulate call initiation
    setTimeout(() => {
      // In a real app, this would integrate with phone functionality
      if (window.confirm(`Call ${name} at ${number}?`)) {
        // For web apps, we can use tel: protocol
        window.open(`tel:${number}`, '_self');
      }
      setIsCalling(false);
    }, 1000);
  };

  const handleInstantCheckupBooking = () => {
    // Check if user is logged in
    if (!user) {
      alert(t('pleaseLoginToAccessInstantCheckup'));
      window.location.href = '/login';
      return;
    }
    // Redirect to instant check-up booking page
    window.location.href = '/instant-checkup-booking';
  };

     return (
     <div ref={buttonRef} className="fixed bottom-6 right-6 z-[9999]">
       {/* Instant Check-up Options Panel */}
       {isExpanded && (
         <div className="absolute bottom-20 right-0 bg-white rounded-2xl shadow-2xl border border-red-200 p-4 mb-2 min-w-80 max-w-sm sm:min-w-80">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-red-600 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {t('instantCheckupServices')}
            </h3>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Instant Check-up Numbers */}
          <div className="space-y-3 mb-4">
            {instantCheckupNumbers.map((service, index) => (
              <button
                key={index}
                onClick={() => handleInstantCheckupCall(service.number, service.name)}
                disabled={isCalling}
                className="w-full flex items-center justify-between p-3 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-200"
              >
                <div className="flex items-center">
                  <span className="text-xl mr-3">{service.icon}</span>
                  <div className="text-left">
                    <p className="font-medium text-gray-800">{service.name}</p>
                    <p className="text-sm text-gray-600">{service.number}</p>
                  </div>
                </div>
                <Phone className="w-4 h-4 text-red-600" />
              </button>
            ))}
          </div>

          {/* Instant Check-up Booking */}
          <button
            onClick={handleInstantCheckupBooking}
            className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-4 rounded-lg font-medium hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-lg"
          >
            <div className="flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 mr-2" />
              {t('instantCheckup')}
            </div>
          </button>

          {/* User Info */}
          {user && (
            <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-gray-700">
              <p><strong>{t('patient')}</strong> {user?.name || 'N/A'}</p>
              <p><strong>Phone:</strong> {user?.phone || 'N/A'}</p>
            </div>
          )}
        </div>
      )}

             {/* Main Instant Check-up Button */}
       <button
         onClick={() => setIsExpanded(!isExpanded)}
         className={`w-16 h-16 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${
           isExpanded ? 'rotate-45' : ''
         }`}
         style={{
           animation: isExpanded ? 'none' : 'pulse 2s infinite'
         }}
       >
        <div className="flex items-center justify-center">
          {isExpanded ? (
            <X className="w-6 h-6" />
          ) : (
            <Phone className="w-6 h-6" />
          )}
        </div>
      </button>

      {/* Pulse Animation */}
      <style>{`
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
          }
          70% {
            box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
          }
        }
      `}</style>
    </div>
  );
};

export default InstantCheckupButton;
