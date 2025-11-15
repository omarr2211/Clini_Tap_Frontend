import React, { createContext, useContext, useState, useEffect } from 'react';

const ReviewContext = createContext(undefined);

export const useReview = () => {
  const context = useContext(ReviewContext);
  if (!context) {
    throw new Error('useReview must be used within a ReviewProvider');
  }
  return context;
};

export const ReviewProvider = ({ children }) => {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    // Load reviews from localStorage
    const storedReviews = localStorage.getItem('reviews');
    if (storedReviews) {
      setReviews(JSON.parse(storedReviews));
    } else {
      // Initialize with mock data
      const mockReviews = [
        {
          id: '1',
          patientName: 'Sarah Johnson',
          doctorId: '1',
          doctorName: 'Dr. Smith',
          rating: 5,
          comment: 'Excellent service! Dr. Smith was very professional and thorough. The home visit was convenient and comfortable.',
          serviceType: 'General Check-up',
          createdAt: '2024-01-10T10:00:00Z',
          verified: true,
        },
        {
          id: '2',
          patientName: 'Michael Brown',
          doctorId: '1',
          doctorName: 'Dr. Smith',
          rating: 4,
          comment: 'Great experience overall. The doctor arrived on time and was very knowledgeable.',
          serviceType: 'Blood Test',
          createdAt: '2024-01-08T14:00:00Z',
          verified: true,
        },
        {
          id: '3',
          patientName: 'Emily Davis',
          doctorId: '2',
          doctorName: 'Dr. Johnson',
          rating: 5,
          comment: 'Outstanding physiotherapy session. Really helped with my back pain.',
          serviceType: 'Physiotherapy',
          createdAt: '2024-01-05T16:00:00Z',
          verified: true,
        },
      ];
      setReviews(mockReviews);
      localStorage.setItem('reviews', JSON.stringify(mockReviews));
    }
  }, []);

  const addReview = (reviewData) => {
    const newReview = {
      ...reviewData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      verified: false, // Would be verified after booking completion
    };

    const updatedReviews = [...reviews, newReview];
    setReviews(updatedReviews);
    localStorage.setItem('reviews', JSON.stringify(updatedReviews));
  };

  const getDoctorReviews = (doctorId) => {
    return reviews.filter(review => review.doctorId === doctorId);
  };

  const getDoctorRating = (doctorId) => {
    const doctorReviews = getDoctorReviews(doctorId);
    if (doctorReviews.length === 0) return 0;

    const totalRating = doctorReviews.reduce((sum, review) => sum + review.rating, 0);
    return Math.round((totalRating / doctorReviews.length) * 10) / 10;
  };

  const getRecentReviews = (limit = 10) => {
    return reviews
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  };

  return (
    <ReviewContext.Provider value={{
      reviews,
      addReview,
      getDoctorReviews,
      getDoctorRating,
      getRecentReviews,
    }}>
      {children}
    </ReviewContext.Provider>
  );
};
