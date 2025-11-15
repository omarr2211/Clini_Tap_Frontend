import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { saveDraft, getDraft } from '../api/users';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { 
  ArrowLeft, 
  User, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  Heart,
  AlertCircle,
  CheckCircle,
  ArrowRight
} from 'lucide-react';

const PatientDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, ready } = useTranslation();
  
  // Phone number validation function
  const validatePhoneNumber = (phone) => {
    if (!phone) return true; // Allow empty for optional fields
    // Remove any non-digit characters
    const cleanPhone = phone.replace(/\D/g, '');
    
    // Check if phone starts with valid prefixes
    const validPrefixes = ['010', '011', '012', '015', '10', '11', '12', '15'];
    
    // Check if phone starts with any valid prefix
    return validPrefixes.some(prefix => cleanPhone.startsWith(prefix));
  };
  const { showSuccess, showError } = useNotification();
  const { user } = useAuth();
  
  // Helper: calculate age from a Date or ISO string
  const calculateAge = (dob) => {
    if (!dob) return '';
    try {
      const birthDate = new Date(dob);
      if (Number.isNaN(birthDate.getTime())) return '';
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return String(age);
    } catch {
      return '';
    }
  };
  
  const bookingData = location.state?.bookingData;
  
  const [formData, setFormData] = useState({
    // Booking Type
    bookingForSelf: true,
    relationshipToPatient: '',
    
    // Patient Information
    patientName: user?.name || '',
    patientAge: calculateAge(user?.dateOfBirth),
    patientGender: user?.gender || '',
    patientPhone: user?.phone || '',
    patientEmail: user?.email || '',
    emergencyContact: '',
    emergencyPhone: '',
    
    // Medical Information
    chiefComplaint: '',
    symptoms: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]); // Drive links

  // Load draft on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await getDraft('patientDetailsDraft');
        const draft = res.data?.data;
        if (draft && typeof draft === 'object') {
          setFormData(prev => ({ ...prev, ...draft }));
        }
      } catch (error) {
        // Silently handle authentication errors
        if (error.response?.status !== 403) {
          console.log('Draft loading failed (optional feature):', error.message);
        }
      }
    })();
  }, []);

  // Persist draft as user types
  useEffect(() => {
    // Only save draft if user is authenticated
    if (user) {
      saveDraft('patientDetailsDraft', formData).catch((error) => {
        // Silently handle authentication errors
        if (error.response?.status !== 403) {
          console.log('Draft saving failed (optional feature):', error.message);
        }
      });
    }
  }, [formData, user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleBookingTypeChange = (bookingForSelf) => {
    setFormData(prev => ({
      ...prev,
      bookingForSelf,
      relationshipToPatient: bookingForSelf ? '' : prev.relationshipToPatient,
      // If booking for self, populate with user data
      patientName: bookingForSelf ? (user?.name || '') : '',
      patientPhone: bookingForSelf ? (user?.phone || '') : '',
      patientEmail: bookingForSelf ? (user?.email || '') : '',
      patientAge: bookingForSelf ? calculateAge(user?.dateOfBirth) : '',
      patientGender: bookingForSelf ? (user?.gender || '') : '',
      // Clear optional and medical fields when booking for someone else
      emergencyContact: bookingForSelf ? prev.emergencyContact : '',
      emergencyPhone: bookingForSelf ? prev.emergencyPhone : '',
      chiefComplaint: bookingForSelf ? prev.chiefComplaint : '',
      symptoms: bookingForSelf ? prev.symptoms : ''
    }));
  };

  // Keep form in sync with user profile when bookingForSelf is selected or user changes
  useEffect(() => {
    if (formData.bookingForSelf && user) {
      setFormData(prev => ({
        ...prev,
        patientName: user.name || prev.patientName,
        patientPhone: user.phone || prev.patientPhone,
        patientEmail: user.email || prev.patientEmail,
        patientAge: calculateAge(user.dateOfBirth) || prev.patientAge,
        patientGender: user.gender || prev.patientGender
      }));
    }
  }, [user, formData.bookingForSelf]);

  const validateForm = () => {
    const newErrors = {};
    
    // Booking type validation
    if (!formData.bookingForSelf && !formData.relationshipToPatient.trim()) {
      newErrors.relationshipToPatient = 'Please specify your relationship to the patient';
    }
    
    // Required fields validation
    if (!formData.patientName.trim()) newErrors.patientName = 'Patient name is required';
    if (!formData.patientAge.trim()) newErrors.patientAge = 'Patient age is required';
    if (!formData.patientGender) newErrors.patientGender = 'Gender is required';
    if (!formData.patientPhone.trim()) newErrors.patientPhone = 'Phone number is required';
    if (!formData.chiefComplaint.trim()) newErrors.chiefComplaint = 'Chief complaint is required';
    if (!formData.symptoms.trim()) newErrors.symptoms = 'Symptoms description is required';
    
    // Email validation
    if (formData.patientEmail && !/\S+@\S+\.\S+/.test(formData.patientEmail)) {
      newErrors.patientEmail = 'Please enter a valid email address';
    }
    
    // Phone validation
    if (formData.patientPhone && !validatePhoneNumber(formData.patientPhone)) {
      newErrors.patientPhone = 'Phone number must start with 010, 011, 012, 015, 10, 11, 12, or 15';
    }
    
    // Emergency contact phone validation
    if (formData.emergencyPhone && !validatePhoneNumber(formData.emergencyPhone)) {
      newErrors.emergencyPhone = 'Phone number must start with 010, 011, 012, 015, 10, 11, 12, or 15';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      showError('Please fill in all required fields correctly');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Create complete booking data
      const completeBookingData = {
        ...bookingData,
        patientDetails: { ...formData, previousPrescriptions: uploadedFiles },
        submittedAt: new Date().toISOString()
      };
      
      console.log('Complete booking data:', completeBookingData);
      
      showSuccess('Patient details saved successfully!');
      
      // Clear draft on successful continue
      saveDraft('patientDetailsDraft', null).catch((error) => {
        // Silently handle authentication errors
        if (error.response?.status !== 403) {
          console.log('Draft clearing failed (optional feature):', error.message);
        }
      });
      // Navigate to waiting page for doctor's response
      navigate('/waiting-for-confirmation', {
        state: {
          bookingData: completeBookingData
        }
      });
      
    } catch (error) {
      console.error('Error saving patient details:', error);
      showError('Failed to save patient details. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUploadPrevious = async (files) => {
    try {
      setUploading(true);
      const form = new FormData();
      Array.from(files).forEach(f => form.append('files', f));
      // Use generic Drive upload endpoint
      const res = await api.post('/uploads/drive', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      if (res && res.data && Array.isArray(res.data.files)) {
        setUploadedFiles(prev => [...prev, ...res.data.files]);
      } else {
        throw new Error('Upload failed');
      }
    } catch (err) {
      const msg = err?.response?.data?.details || err?.response?.data?.error || err?.message || 'Unknown error';
      console.error('Previous prescription upload failed:', err?.response?.data || err);
      alert(`Failed to upload prescriptions. ${msg}`);
    } finally {
      setUploading(false);
    }
  };

  const handleBack = () => {
    navigate('/doctor-selection', { state: { selectedService: bookingData?.selectedService } });
  };

  // Show loading state while translations are loading
  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show loading state while translations are loading
  if (!ready) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Booking Data Found</h1>
          <p className="text-gray-600 mb-6">Please go back and select a doctor first.</p>
          <button
            onClick={() => navigate('/services')}
            className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
          >
            Back to Services
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Patient Details & Medical Information</h1>
              <p className="text-gray-600">Please provide your details and describe your medical concern</p>
            </div>
            <button
              onClick={handleBack}
              className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Appointment Summary */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span>Appointment Summary</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Doctor</p>
                  <p className="font-semibold text-gray-900">{bookingData.selectedDoctor?.name}</p>
                  <p className="text-blue-600 text-sm">{bookingData.selectedDoctor?.specialty}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Calendar className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Date & Time</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(bookingData.selectedDate).toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                  <p className="text-gray-600 text-sm">{bookingData.selectedTime}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Type Selection */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <User className="w-5 h-5 text-blue-500" />
              <span>{t('whoIsThisAppointmentFor') || 'Who is this appointment for?'}</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleBookingTypeChange(true)}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  formData.bookingForSelf
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    formData.bookingForSelf ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                  }`}>
                    {formData.bookingForSelf && <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>}
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold">{t('forMyself') || 'For Myself'}</h3>
                    <p className="text-sm text-gray-500">{t('bookingForMyself') || 'I am booking this appointment for myself'}</p>
                  </div>
                </div>
              </button>
              
              <button
                type="button"
                onClick={() => handleBookingTypeChange(false)}
                className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                  !formData.bookingForSelf
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    !formData.bookingForSelf ? 'border-blue-500 bg-blue-500' : 'border-gray-300'
                  }`}>
                    {!formData.bookingForSelf && <div className="w-2 h-2 bg-white rounded-full mx-auto mt-0.5"></div>}
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold">{t('forSomeoneElse') || 'For Someone Else'}</h3>
                    <p className="text-sm text-gray-500">{t('bookingForSomeoneElse') || 'I am booking this appointment for another person'}</p>
                  </div>
                </div>
              </button>
            </div>
            
            {/* Relationship Field - Only show when booking for someone else */}
            {!formData.bookingForSelf && (
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('relationshipToPatient') || 'Your Relationship to the Patient'} *
                </label>
                <select
                  name="relationshipToPatient"
                  value={formData.relationshipToPatient}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.relationshipToPatient ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">{t('selectRelationship') || 'Select Relationship'}</option>
                  <option value="spouse">{t('spouse') || 'Spouse'}</option>
                  <option value="parent">{t('parent') || 'Parent'}</option>
                  <option value="child">{t('child') || 'Child'}</option>
                  <option value="sibling">{t('sibling') || 'Sibling'}</option>
                  <option value="grandparent">{t('grandparent') || 'Grandparent'}</option>
                  <option value="grandchild">{t('grandchild') || 'Grandchild'}</option>
                  <option value="caregiver">{t('caregiver') || 'Caregiver'}</option>
                  <option value="friend">{t('friend') || 'Friend'}</option>
                  <option value="other">{t('other') || 'Other'}</option>
                </select>
                {errors.relationshipToPatient && (
                  <p className="text-red-500 text-sm mt-1">{errors.relationshipToPatient}</p>
                )}
              </div>
            )}
          </div>

          {/* Patient Information */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <User className="w-5 h-5 text-blue-500" />
              <span>Patient Information</span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="patientName"
                  value={formData.patientName}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.patientName ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('enterPatientsFullName')}
                />
                {errors.patientName && <p className="text-red-500 text-sm mt-1">{errors.patientName}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Age *
                </label>
                <input
                  type="number"
                  name="patientAge"
                  value={formData.patientAge}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.patientAge ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('enterAge')}
                  min="0"
                  max="120"
                />
                {errors.patientAge && <p className="text-red-500 text-sm mt-1">{errors.patientAge}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Gender *
                </label>
                <select
                  name="patientGender"
                  value={formData.patientGender}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.patientGender ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.patientGender && <p className="text-red-500 text-sm mt-1">{errors.patientGender}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">+20</span>
                  </div>
                  <input
                    type="tel"
                    name="patientPhone"
                    value={formData.patientPhone}
                    onChange={handleInputChange}
                    className={`w-full pl-12 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.patientPhone ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder={t('enterPhoneNumber')}
                  />
                </div>
                {errors.patientPhone && <p className="text-red-500 text-sm mt-1">{errors.patientPhone}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  name="patientEmail"
                  value={formData.patientEmail}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.patientEmail ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('enterEmailAddress')}
                />
                {errors.patientEmail && <p className="text-red-500 text-sm mt-1">{errors.patientEmail}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Person's Name <span className="text-gray-500 text-sm">(Optional)</span>
                </label>
                <input
                  type="text"
                  name="emergencyContact"
                  value={formData.emergencyContact}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter additional person's name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Phone Number <span className="text-gray-500 text-sm">(Optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500 text-sm">+20</span>
                  </div>
                  <input
                    type="tel"
                    name="emergencyPhone"
                    value={formData.emergencyPhone}
                    onChange={handleInputChange}
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={t('optionalSecondPhoneNumber')}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-500" />
              <span>Medical Information</span>
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chief Complaint *
                </label>
                <textarea
                  name="chiefComplaint"
                  value={formData.chiefComplaint}
                  onChange={handleInputChange}
                  rows={3}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.chiefComplaint ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder={t('describeMainConcern')}
                />
                {errors.chiefComplaint && <p className="text-red-500 text-sm mt-1">{errors.chiefComplaint}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Symptoms *
                </label>
                <textarea
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleInputChange}
                  rows={4}
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.symptoms ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Describe your symptoms in detail (pain, discomfort, changes, etc.)"
                />
                {errors.symptoms && <p className="text-red-500 text-sm mt-1">{errors.symptoms}</p>}
              </div>
              
              
            </div>

          {/* Previous prescriptions upload */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Upload previous prescriptions (optional)</label>
            <input type="file" multiple onChange={(e) => handleUploadPrevious(e.target.files)} />
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {uploadedFiles.map((f, idx) => (
                <a key={idx} href={f.url || '#'} target={f.url ? '_blank' : undefined} rel="noreferrer" className="text-sm text-blue-600 underline break-all">
                  {f.originalName || f.filename}
                </a>
              ))}
            </div>
            {uploading && <p className="text-xs text-gray-500 mt-1">Uploading...</p>}
          </div>
          </div>


          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={handleBack}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-8 py-3 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientDetails;
