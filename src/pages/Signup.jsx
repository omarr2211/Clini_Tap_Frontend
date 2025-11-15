import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Lock, Eye, EyeOff, Calendar, MapPin, Stethoscope, FileText } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
// Remove this line - signup is available from AuthContext

const Signup = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login, signup, user, isLoading } = useContext(AuthContext);

  // Redirect if user is already logged in
  React.useEffect(() => {
    if (!isLoading && user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else if (user.role === 'doctor') {
        navigate('/doctor-dashboard');
      } else {
        navigate('/');
      }
    }
  }, [user, isLoading, navigate]);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    buildingNo: '',
    apartmentNo: '',
    streetName: '',
    area: '',
    dateOfBirth: '',
    emergencyContact: '',
    medicalHistory: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const areaOptions = [
    'Fifth Settlement',
    'First Settlement',
    'Madinaty',
    'Sherouk City',
    'El Rehab',
    'Masr El Gedida'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  // Phone number validation function
  const validatePhoneNumber = (phone) => {
    // Remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Check if phone starts with valid prefixes
    const validPrefixes = ['010', '011', '012', '015', '10', '11', '12', '15'];
    
    // Check if phone starts with any valid prefix
    return validPrefixes.some(prefix => cleanPhone.startsWith(prefix));
  };

  const validateStep1 = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.confirmPassword) {
      setError(t('fillAllFields'));
      return false;
    }
    
    // Validate phone number format
    if (!validatePhoneNumber(formData.phone)) {
      setError('Phone number must start with 010, 011, 012, 015, 10, 11, 12, or 15');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError(t('passwordsDontMatch'));
      return false;
    }
    if (formData.password.length < 6) {
      setError(t('passwordTooShort'));
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate required fields for step 2
    if (step === 2) {
      // Patient validation - check if address fields are filled
      if (!formData.buildingNo || !formData.apartmentNo || !formData.streetName || !formData.area) {
        setError(t('fillAddressFields'));
        setLoading(false);
        return;
      }
    }

    try {

      const success = await signup(formData, 'patient');
      if (success) {
        navigate('/');
      } else {
        setError(t('failedToCreateAccount'));
      }
    } catch (error) {
      console.error('❌ Signup error:', error);
      setError(error.response?.data?.message || t('errorDuringSignup'));
    } finally {
      setLoading(false);
    }
  };

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#ACC7C1]/10 to-white flex items-center justify-center">
        <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#135052] mx-auto mb-4"></div>
          <p className="text-gray-600">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {t('createYourAccount')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
                            Join {t('websiteName')} for professional medical care at your doorstep
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow rounded-lg">
          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 1 ? 'bg-[#135052] text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                1
              </div>
                              <div className={`w-16 h-1 ${step >= 2 ? 'bg-[#135052]' : 'bg-gray-200'}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                  step >= 2 ? 'bg-[#135052] text-white' : 'bg-gray-200 text-gray-600'
              }`}>
                2
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <>
                {/* Name */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">{t('fullName')}</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      placeholder={t('fullNamePlaceholder')}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">{t('emailAddress')}</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      placeholder={t('emailPlaceholder')}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">{t('phoneNumber')}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                      placeholder={t('phoneNumberPlaceholder')}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">{t('password')}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      placeholder={t('createPassword')}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">{t('confirmPassword')}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                      placeholder={t('confirmPasswordPlaceholder')}
                      className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <button type="button" onClick={handleNext} className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-colors font-semibold">
                  {t('next')}
                </button>
              </>
            )}

            {step === 2 && (
              <>
                {/* Address Information */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="buildingNo" className="block text-sm font-medium text-gray-700 mb-2">{t('buildingNo')}</label>
                    <input
                      type="text"
                      id="buildingNo"
                      name="buildingNo"
                      value={formData.buildingNo}
                      onChange={handleChange}
                      placeholder={t('buildingNoPlaceholder')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label htmlFor="apartmentNo" className="block text-sm font-medium text-gray-700 mb-2">{t('apartmentNo')}</label>
                    <input
                      type="text"
                      id="apartmentNo"
                      name="apartmentNo"
                      value={formData.apartmentNo}
                      onChange={handleChange}
                      placeholder={t('apartmentNoPlaceholder')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="streetName" className="block text-sm font-medium text-gray-700 mb-2">{t('streetName')}</label>
                  <input
                    type="text"
                    id="streetName"
                    name="streetName"
                    value={formData.streetName}
                    onChange={handleChange}
                    placeholder={t('streetNamePlaceholder')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="area" className="block text-sm font-medium text-gray-700 mb-2">{t('area')}</label>
                  <select
                    id="area"
                    name="area"
                    value={formData.area}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">{t('selectArea')}</option>
                    {areaOptions.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="dateOfBirth" className="block text-sm font-medium text-gray-700 mb-2">{t('dateOfBirth')}</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      id="dateOfBirth"
                      name="dateOfBirth"
                      value={formData.dateOfBirth}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="emergencyContact" className="block text-sm font-medium text-gray-700 mb-2">
                    {t('additionalPhoneNumber')} <span className="text-gray-500 text-sm">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      id="emergencyContact"
                      name="emergencyContact"
                      value={formData.emergencyContact}
                      onChange={handleChange}
                      placeholder={t('optionalSecondPhoneNumber')}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="medicalHistory" className="block text-sm font-medium text-gray-700 mb-2">{t('medicalHistory')}</label>
                  <textarea
                    id="medicalHistory"
                    name="medicalHistory"
                    value={formData.medicalHistory}
                    onChange={handleChange}
                    rows={3}
                    placeholder={t('medicalHistoryPlaceholder')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex space-x-4">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition-colors font-semibold">
                    {t('back')}
                  </button>
                  <button type="submit" disabled={loading} className="flex-1 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-colors font-semibold disabled:opacity-50">
                    {loading ? t('creatingAccount') : t('createAccount')}
                  </button>
                </div>
              </>
            )}
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {t('alreadyHaveAccount')}{' '}
              <Link to="/login" className="text-[#135052] hover:text-[#135052]/80 font-medium">{t('signIn')}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
