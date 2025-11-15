import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Stethoscope, Shield, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { forgotPassword } from '../api/auth';

const Login = () => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [detectedAccountType, setDetectedAccountType] = useState(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState('');
  const navigate = useNavigate();
  const { login, user, isLoading } = useAuth();   // ✅ get login from context
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isDoctorMode = searchParams.get('mode') === 'doctor';

  // Redirect if user is already logged in
  React.useEffect(() => {
    if (!isLoading && user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'doctor') {
        navigate('/doctor-dashboard');
      } else if (user.role === 'supervisor') {
        navigate('/supervisor-dashboard');
      } else {
        navigate('/');
      }
    }
  }, [user, isLoading, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    
    // Update detected account type when email changes (skip in doctor mode)
    if (e.target.name === 'email' && !isDoctorMode) {
      const accountType = getAccountType(e.target.value);
      setDetectedAccountType(accountType);
    }
  };

  // Function to determine account type based on email domain
  const getAccountType = (email) => {
    if (isDoctorMode) return 'doctor';
    const domain = email.split('@')[1]?.toLowerCase();
    
    // Define domain patterns for different account types
    if (domain?.includes('supervisor')) {
      return 'supervisor';
    } else if (domain?.includes('admin') || domain?.includes('doconway.admin') || domain === 'dow.com') {
      return 'admin';
    } else {
      return 'patient';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const accountType = getAccountType(formData.email);


      // Use the AuthContext login function
      const success = await login(formData.email, formData.password, accountType);

      if (success) {
        // Get user data from localStorage
        const userData = JSON.parse(localStorage.getItem('user'));


        // Navigate based on user role
        if (userData.role === 'admin') {
          navigate('/admin');
        } else if (userData.role === 'doctor') {
          navigate('/doctor-dashboard');
        } else if (userData.role === 'supervisor') {
          navigate('/supervisor-dashboard');
        } else {
          navigate('/');
        }
      } else {
        setError(t('invalidCredentials'));
      }

    } catch (err) {
      console.error('❌ Login failed:', err);
      const status = err.response?.status;
      if (status === 400 || status === 401) {
        setError(err.response?.data?.error || t('invalidCredentials'));
      } else {
        setError(t('loginFailedTryAgain'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotPasswordEmail) {
      setForgotPasswordMessage('Please enter your email address.');
      return;
    }

    setForgotPasswordLoading(true);
    setForgotPasswordMessage('');

    try {
      await forgotPassword(forgotPasswordEmail);
      setForgotPasswordMessage('Password reset email sent! Please check your inbox and follow the instructions.');
      setForgotPasswordEmail('');
    } catch (err) {
      console.error('Forgot password error:', err);
      setForgotPasswordMessage(err.response?.data?.error || 'Failed to send reset email. Please try again.');
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#ACC7C1]/10 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#ACC7C1]/10 to-white py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="bg-[#135052] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Stethoscope className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{t('welcomeBack')}</h1>
            <p className="text-gray-600 mt-2">{t('signInToAccount')}</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                {t('emailAddress')}
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('emailPlaceholder')}
                />
              </div>
              
              {/* Account Type Indicator (hidden in doctor mode) */}
              {!isDoctorMode && detectedAccountType && formData.email && (
                <div className="mt-2 flex items-center space-x-2">
                  {detectedAccountType === 'admin' && (
                    <>
                      <Shield className="w-4 h-4 text-purple-600" />
                      <span className="text-sm text-purple-600 font-medium">{t('adminAccount')}</span>
                    </>
                  )}
                  {detectedAccountType === 'patient' && (
                    <>
                      <User className="w-4 h-4 text-[#135052]" />
                      <span className="text-sm text-[#135052] font-medium">{t('patientAccount')}</span>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                {t('password')}
              </label>
              <div className={`relative ${error ? 'has-[data-error=true]':''}`} data-error={!!error}>
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${error ? 'border-red-400' : 'border-gray-300'}`}
                  placeholder={t('passwordPlaceholder')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {error && (
                <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-sm text-[#135052] hover:text-[#0f3d42] font-medium"
              >
                Forgot Password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? t('signingIn') : t('signIn')}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {t('dontHaveAccount')}{' '}
              <Link to="/signup" className="text-[#135052] hover:text-[#0f3d42] font-medium">
                {t('signUp')}
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
            <div className="text-center mb-6">
              <div className="bg-[#135052] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Reset Password</h2>
              <p className="text-gray-600">Enter your email address and we'll send you a link to reset your password.</p>
            </div>

            {forgotPasswordMessage && (
              <div className={`mb-6 p-4 rounded-lg ${
                forgotPasswordMessage.includes('sent') 
                  ? 'bg-green-50 border border-green-200 text-green-800' 
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}>
                <p className="text-sm">{forgotPasswordMessage}</p>
              </div>
            )}

            <form onSubmit={handleForgotPassword} className="space-y-6">
              <div>
                <label htmlFor="forgotEmail" className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    id="forgotEmail"
                    value={forgotPasswordEmail}
                    onChange={(e) => setForgotPasswordEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent"
                    placeholder={t('enterYourEmailAddress')}
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setForgotPasswordMessage('');
                    setForgotPasswordEmail('');
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={forgotPasswordLoading}
                  className="flex-1 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {forgotPasswordLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
