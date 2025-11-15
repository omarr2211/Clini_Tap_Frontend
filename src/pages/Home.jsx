import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Calendar, Clock, Shield, Star, Users, Heart, Phone, CheckCircle, MessageCircle } from 'lucide-react';
import { getReviews } from '../api/reviews';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

const Home = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const location = useLocation();
  const { showError } = useNotification();
  const [recentReviews, setRecentReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);

  useEffect(() => {
    loadRecentReviews();
  }, []);

  // Show sorry message if redirected from declined booking
  useEffect(() => {
    if (location.state?.bookingDeclined) {
      showError('Sorry, the doctor declined your request. Please try another doctor or time.');
      // Clear the state to prevent showing the message again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state, showError]);

  const loadRecentReviews = async () => {
    try {
      setLoadingReviews(true);
      const response = await getReviews();
      if (response.data) {
        // Get the 3 most recent reviews and format them for display
        const latestReviews = response.data.slice(0, 3).map(review => ({
          _id: review._id,
          comment: review.comment,
          rating: review.rating,
          author: review.patientId?.name || 'Anonymous',
          doctorName: review.doctorId?.name || 'Doctor',
          createdAt: review.createdAt
        }));
        setRecentReviews(latestReviews);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
      // Fallback to empty array if API fails
      setRecentReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Marquee Banner */}
      <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 overflow-hidden relative">
        <div className="marquee-container">
          <div className="marquee-content">
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
            <span className="font-semibold text-base md:text-lg">{t('allServicePricesUnified', { defaultValue: 'All service prices are unified' })} • </span>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-[#135052] to-[#ACC7C1] text-white py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t('professionalMedicalCare')}</h1>
          <p className="text-lg mb-8">{t('qualityHealthcare')}</p>
          <div className="flex justify-center">
            <Link
              to="/services"
              className="bg-white text-[#135052] px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors font-semibold shadow-lg hover:shadow-xl"
            >
              {t('bookAVisit')}
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <Calendar className="w-10 h-10 mx-auto text-[#135052] mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t('easyBooking')}</h3>
            <p className="text-gray-600">{t('easyBookingDesc')}</p>
          </div>
          <div>
            <Shield className="w-10 h-10 mx-auto text-[#135052] mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t('certifiedProfessionals')}</h3>
            <p className="text-gray-600">{t('certifiedProfessionalsDesc')}</p>
          </div>
          <div>
            <Clock className="w-10 h-10 mx-auto text-[#135052] mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t('availability24_7')}</h3>
            <p className="text-gray-600">{t('availability24_7Desc')}</p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-white px-4">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">{t('howItWorks')}</h2>
          <p className="text-xl text-gray-600 mb-12">{t('howItWorksSubtitle')}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('step1')}</h3>
              <p className="text-gray-600">{t('step1Desc')}</p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('step2')}</h3>
              <p className="text-gray-600">{t('step2Desc')}</p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('step3')}</h3>
              <p className="text-gray-600">{t('step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-16 bg-gray-50 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">{t('whatPatientsSay')}</h2>
          {loadingReviews ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">{t('loadingReviews')}</span>
            </div>
          ) : recentReviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {recentReviews.map((review, index) => (
                <div key={review._id || index} className="bg-white rounded-2xl shadow p-6">
                  <p className="text-gray-700 mb-4">"{review.comment}"</p>
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-600">{review.rating} / 5</span>
                  </div>
                  <p className="text-sm text-gray-500">– {review.author}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">{t('noReviewsYet')}</p>
            </div>
          )}
          {recentReviews.length > 0 && (
            <Link
              to="/reviews"
              className="inline-block mt-8 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-colors font-semibold"
            >
              {t('readMoreReviews')}
            </Link>
          )}
        </div>
      </section>

      {/* CTA Section - Only show for non-logged in users */}
      {!user && (
        <section className="py-16 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-4">{t('readyToGetStarted')}</h2>
            <p className="text-lg mb-8">{t('joinThousands')}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/signup"
                className="bg-white text-[#135052] px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors font-semibold text-lg"
              >
                Sign Up as a Patient
              </Link>
              <Link
                to="/join-team"
                className="bg-white text-[#135052] px-8 py-4 rounded-lg hover:bg-gray-100 transition-colors font-semibold text-lg"
              >
                Join our Medical Team
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
