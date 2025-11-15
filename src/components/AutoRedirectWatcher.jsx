import React, { useEffect, useRef } from 'react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

const POLL_MS = 5000;

const AutoRedirectWatcher = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const timerRef = useRef(null);

  useEffect(() => {
    if (!user || user.role !== 'user') return;
    // Do not run on payment or confirmation routes to avoid loops
    if (location.pathname.startsWith('/booking-confirmation') || location.pathname.startsWith('/payment-pending')) return;

    const run = async () => {
      const id = localStorage.getItem('pendingBookingId');
      if (!id) return;
      try {
        const resp = await api.get(`/bookings/${id}/timer`);
        const status = resp?.data?.status;
        if (status && status !== 'pending') {
          localStorage.removeItem('pendingBookingId');
          if (status === 'accepted') {
            // Redirect to payment page
            navigate('/booking-confirmation', { state: { existingBookingId: id }, replace: true });
          } else if (status === 'rejected' || status === 'timeout') {
            // Redirect to home with sorry message
            navigate('/', { state: { bookingDeclined: true }, replace: true });
          }
          return;
        }
        // Fallback to details if needed
        const details = await api.get(`/bookings/${id}`);
        const statusNow = details?.data?.status;
        if (statusNow && statusNow !== 'pending') {
          localStorage.removeItem('pendingBookingId');
          if (statusNow === 'accepted') {
            navigate('/booking-confirmation', { state: { existingBookingId: id }, replace: true });
          } else if (statusNow === 'rejected' || statusNow === 'timeout') {
            // Redirect to home with sorry message
            navigate('/', { state: { bookingDeclined: true }, replace: true });
          }
        }
      } catch (e) {
        // ignore
      }
    };

    timerRef.current = setInterval(run, POLL_MS);
    run();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [user, location.pathname]);

  return null;
};

export default AutoRedirectWatcher;



