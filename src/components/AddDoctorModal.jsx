import React, { useState } from 'react';
import { X, User, Mail, Phone, Stethoscope, FileText, MapPin, Clock, Save, Loader } from 'lucide-react';
import { createDoctor } from '../api/doctor';
import { useTranslation } from 'react-i18next';

const AddDoctorModal = ({ isOpen, onClose, onSuccess, onError }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    specialty: '',
    price: 1500,
    licenseNumber: '',
    bio: '',
    serviceArea: '',
    password: '',
    confirmPassword: ''
  });
  
  const [availability, setAvailability] = useState({
    monday: { available: true, hours: { start: '09:00', end: '17:00' } },
    tuesday: { available: true, hours: { start: '09:00', end: '17:00' } },
    wednesday: { available: true, hours: { start: '09:00', end: '17:00' } },
    thursday: { available: true, hours: { start: '09:00', end: '17:00' } },
    friday: { available: true, hours: { start: '09:00', end: '17:00' } },
    saturday: { available: false, hours: { start: '09:00', end: '17:00' } },
    sunday: { available: false, hours: { start: '09:00', end: '17:00' } }
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const specialties = [
    'GP',
    'Family Doctor',
    'Internal Doctors',
    'Cardiologists',
    'Orthopedic',
      'Gynecology and Obstetrics',
  'Dental Care',
  'Physiotherapy',
  'Blood Tests',
  'X-Ray Services',
  'Surgery',
  'Psychiatrist',
    'Pediatrician',
    'Otolaryngologist'
  ];



  const days = [
    { key: 'monday', label: t('monday') },
    { key: 'tuesday', label: t('tuesday') },
    { key: 'wednesday', label: t('wednesday') },
    { key: 'thursday', label: t('thursday') },
    { key: 'friday', label: t('friday') },
    { key: 'saturday', label: t('saturday') },
    { key: 'sunday', label: t('sunday') }
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = t('nameRequired');
    if (!formData.email.trim()) newErrors.email = t('emailRequired');
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = t('emailInvalid');
    
    if (!formData.phone.trim()) newErrors.phone = t('phoneRequired');
    if (!formData.specialty) newErrors.specialty = t('specialtyRequired');
    if (!formData.password) newErrors.password = t('passwordRequired');
    else if (formData.password.length < 6) newErrors.password = t('passwordTooShort');
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('passwordsDontMatch');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const doctorData = {
        ...formData,
        availability,
        isAvailable: true,
        role: 'doctor',
        price: Number(formData.price),
        doctorprice: Number(formData.price)
      };

      // Remove confirmPassword from the data sent to API
      delete doctorData.confirmPassword;

      await createDoctor(doctorData);
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        specialty: '',
        price: 1500,
        licenseNumber: '',
        bio: '',
        serviceArea: '',
        password: '',
        confirmPassword: ''
      });
      
      setAvailability({
        monday: { available: true, hours: { start: '09:00', end: '17:00' } },
        tuesday: { available: true, hours: { start: '09:00', end: '17:00' } },
        wednesday: { available: true, hours: { start: '09:00', end: '17:00' } },
        thursday: { available: true, hours: { start: '09:00', end: '17:00' } },
        friday: { available: true, hours: { start: '09:00', end: '17:00' } },
        saturday: { available: false, hours: { start: '09:00', end: '17:00' } },
        sunday: { available: false, hours: { start: '09:00', end: '17:00' } }
      });
      
      setErrors({});
      onSuccess();
      onClose();
         } catch (error) {
       console.error('Error creating doctor:', error);
       const errorMessage = error.response?.data?.error || t('failedToCreateDoctor');
       setErrors({ submit: errorMessage });
       if (onError) {
         onError(errorMessage);
       }
     } finally {
       setIsLoading(false);
     }
  };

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

  const handleAvailabilityChange = (day, field, value) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-green-500 rounded-lg flex items-center justify-center">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">{t('addNewDoctor')}</h2>
              <p className="text-sm text-gray-500">{t('createNewDoctorAccount')}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {errors.submit}
            </div>
          )}

          {/* Basic Information */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('basicInformation')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <User className="w-4 h-4 inline mr-2" />
                  {t('fullName')} *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={t('fullNamePlaceholder')}
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>



              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Mail className="w-4 h-4 inline mr-2" />
                  {t('emailAddress')} *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={t('emailPlaceholder')}
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Phone className="w-4 h-4 inline mr-2" />
                  {t('phoneNumber')} *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.phone ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={t('phonePlaceholder')}
                />
                {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Stethoscope className="w-4 h-4 inline mr-2" />
                  {t('specialty')} *
                </label>
                <select
                  name="specialty"
                  value={formData.specialty}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.specialty ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">{t('selectSpecialty')}</option>
                  {specialties.map(specialty => (
                    <option key={specialty} value={specialty}>{specialty}</option>
                  ))}
                </select>
                {errors.specialty && <p className="text-red-500 text-sm mt-1">{errors.specialty}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                Price (EGP) *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                min="0"
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.price ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="1500"
              />
              {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FileText className="w-4 h-4 inline mr-2" />
                  {t('licenseNumber')}
                </label>
                <input
                  type="text"
                  name="licenseNumber"
                  value={formData.licenseNumber}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('licensePlaceholder')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin className="w-4 h-4 inline mr-2" />
                  {t('serviceArea')}
                </label>
                <input
                  type="text"
                  name="serviceArea"
                  value={formData.serviceArea}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder={t('serviceAreaPlaceholder')}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('bio')}
              </label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                rows="3"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={t('bioPlaceholder')}
              />
            </div>
          </div>



          {/* Password */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('accountSecurity')}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('password')} *
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={t('passwordPlaceholder')}
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('confirmPassword')} *
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder={t('confirmPasswordPlaceholder')}
                />
                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
              </div>
            </div>
          </div>

          {/* Availability */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              <Clock className="w-5 h-5 inline mr-2" />
              {t('availabilitySchedule')}
            </h3>
            <div className="space-y-3">
              {days.map(day => (
                <div key={day.key} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3 min-w-[120px]">
                    <input
                      type="checkbox"
                      id={day.key}
                      checked={availability[day.key].available}
                      onChange={(e) => handleAvailabilityChange(day.key, 'available', e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={day.key} className="text-sm font-medium text-gray-700">
                      {day.label}
                    </label>
                  </div>
                  
                  {availability[day.key].available && (
                    <div className="flex items-center space-x-2">
                      <input
                        type="time"
                        value={availability[day.key].hours.start}
                        onChange={(e) => handleAvailabilityChange(day.key, 'hours', { 
                          ...availability[day.key].hours, 
                          start: e.target.value 
                        })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <span className="text-gray-500">{t('to')}</span>
                      <input
                        type="time"
                        value={availability[day.key].hours.end}
                        onChange={(e) => handleAvailabilityChange(day.key, 'hours', { 
                          ...availability[day.key].hours, 
                          end: e.target.value 
                        })}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl hover:from-blue-700 hover:to-green-600 transition-all duration-200 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>{t('creating')}</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{t('createDoctorAccount')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDoctorModal;
