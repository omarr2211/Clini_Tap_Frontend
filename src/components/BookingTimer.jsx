import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useTranslation } from 'react-i18next';

const BookingTimer = ({ bookingId, onExpired }) => {
  const { t } = useTranslation();
  const [remainingTime, setRemainingTime] = useState(0);
  const [isExpired, setIsExpired] = useState(false);
  const [status, setStatus] = useState('pending');

  useEffect(() => {
    let interval;
    
    const fetchTimerStatus = async () => {
      try {
        const response = await api.get(`/bookings/${bookingId}/timer`);
        const { remainingTimeSeconds, isExpired: expired, status: bookingStatus } = response.data;
        
        setRemainingTime(remainingTimeSeconds);
        setIsExpired(expired);
        setStatus(bookingStatus);
        
        if (expired && onExpired) {
          onExpired();
        }
      } catch (error) {
        console.error('Error fetching timer status:', error);
      }
    };

    // Initial fetch
    fetchTimerStatus();

    // Update timer every second
    interval = setInterval(() => {
      setRemainingTime(prev => {
        const newTime = Math.max(0, prev - 1);
        if (newTime === 0 && !isExpired) {
          setIsExpired(true);
          if (onExpired) {
            onExpired();
          }
        }
        return newTime;
      });
    }, 1000);

    // Fetch status every 30 seconds to sync with server
    const statusInterval = setInterval(fetchTimerStatus, 30000);

    return () => {
      clearInterval(interval);
      clearInterval(statusInterval);
    };
  }, [bookingId, onExpired, isExpired]);

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (isExpired) return 'text-red-600';
    if (remainingTime <= 300) return 'text-red-500'; // Last 5 minutes
    if (remainingTime <= 600) return 'text-yellow-600'; // Last 10 minutes
    return 'text-green-600';
  };

  const getTimerBgColor = () => {
    if (isExpired) return 'bg-red-100 border-red-300';
    if (remainingTime <= 300) return 'bg-red-50 border-red-200';
    if (remainingTime <= 600) return 'bg-yellow-50 border-yellow-200';
    return 'bg-green-50 border-green-200';
  };

  if (status !== 'pending') {
    return null;
  }

  return (
    <div className={`inline-flex items-center px-3 py-1 rounded-full border ${getTimerBgColor()}`}>
      <div className="flex items-center space-x-2">
        <svg 
          className={`w-4 h-4 ${getTimerColor()}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
          />
        </svg>
        <span className={`text-sm font-medium ${getTimerColor()}`}>
          {isExpired ? t('expired') : formatTime(remainingTime)}
        </span>
      </div>
    </div>
  );
};

export default BookingTimer;
