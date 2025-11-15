import React, { useState, useEffect } from 'react';
import { User, Camera, MapPin, Lock, Save, Edit, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../contexts/NotificationContext';
import { useTranslation } from 'react-i18next';

const Profile = () => {
  const { user, updateProfile, updatePassword } = useAuth();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const { t } = useTranslation();
  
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
  

  
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [profileImage, setProfileImage] = useState(user?.profileImage || null);
  const [editData, setEditData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    phone2: user?.phone2 || '',
    buildingNo: user?.buildingNo || '',
    apartmentNo: user?.apartmentNo || '',
    streetName: user?.streetName || '',
    area: user?.area || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  


  const areaOptions = [
    'Fifth Settlement',
    'First Settlement', 
    'Madinaty',
    'Sherouk City',
    'El Rehab',
    'Masr El Gedida'
  ];

  // Sync form data with user data when user changes
  useEffect(() => {
    if (user) {
      // Debug: Log the raw dateOfBirth value
      console.log('Raw dateOfBirth from user:', user.dateOfBirth);
      
      // Format date for HTML date input (YYYY-MM-DD)
      const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        try {
          const date = new Date(dateString);
          if (isNaN(date.getTime())) return '';
          const formatted = date.toISOString().split('T')[0];
          console.log('Formatted date for input:', formatted);
          return formatted;
        } catch (error) {
          console.error('Error formatting date:', error);
          return '';
        }
      };

      setEditData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        phone2: user.phone2 || '',
        buildingNo: user.buildingNo || '',
        apartmentNo: user.apartmentNo || '',
        streetName: user.streetName || '',
        area: user.area || '',
        dateOfBirth: formatDateForInput(user.dateOfBirth),
        gender: user.gender || ''
      });
      setProfileImage(user.profileImage || null);
    }
  }, [user]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    
    
    // Include profile image in the update data
    const updateData = {
      ...editData,
      profileImage: profileImage
    };
    
    const success = await updateProfile(updateData);
    if (success) {
      setIsEditing(false);
      alert('Profile updated successfully!');
    } else {
      alert('Failed to update profile. Please try again.');
    }
  };

  const handlePasswordUpdate = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    
    try {
      await updatePassword(passwordData.currentPassword, passwordData.newPassword);
      alert('Password updated successfully!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setIsEditingPassword(false);
    } catch (error) {
      if (error.response?.data?.error) {
        alert(error.response.data.error);
      } else {
        alert('Failed to update password. Please try again.');
      }
    }
  };



  if (!user) {
    return <div>Please log in to view your profile.</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] px-6 py-8 text-white">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center overflow-hidden">
                  {profileImage ? (
                    <img src={profileImage} alt={t('profile')} className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-blue-600" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                  <Camera className="w-4 h-4 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div>
                <h1 className="text-3xl font-bold">{user.name}</h1>
                <p className="text-blue-100">Manage your profile and preferences</p>
                {user.publicId && (
                  <p className="mt-1 text-sm text-blue-100/90">{t('userId') || 'User ID'}: <span className="font-semibold">{user.publicId}</span></p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Basic Personal Information */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <User className="w-5 h-5 mr-2 text-blue-600" />
              {t('basicInformation')}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('fullName')}</label>
                <input
                  type="text"
                  name="name"
                  value={editData.name}
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  name="email"
                  value={editData.email}
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('phoneNumber')}</label>
                <input
                  type="tel"
                  name="phone"
                  value={editData.phone}
                  disabled={true}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Phone Number <span className="text-gray-500 text-sm">(Optional)</span>
                </label>
                <div className="flex space-x-2">
                  <input
                    type="tel"
                    name="phone2"
                    value={editData.phone2}
                    onChange={handleChange}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={t('optionalSecondPhoneNumber')}
                  />
                  <button
                    onClick={async () => {
                      // Validate phone number before saving
                      if (editData.phone2 && !validatePhoneNumber(editData.phone2)) {
                        alert('Phone number must start with 010, 011, 012, 015, 10, 11, 12, or 15');
                        return;
                      }
                      
                      const success = await updateProfile({ phone2: editData.phone2 });
                      if (success) {
                        alert('Additional phone number updated successfully!');
                      } else {
                        alert('Failed to update additional phone number. Please try again.');
                      }
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('dateOfBirth')}</label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={editData.dateOfBirth}
                    disabled={true}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('gender')}</label>
                  <select
                    name="gender"
                    value={editData.gender}
                    disabled={true}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                  >
                    <option value="">{t('selectGender')}</option>
                    <option value="male">{t('male')}</option>
                    <option value="female">{t('female')}</option>
                    <option value="other">{t('other')}</option>
                  </select>
                </div>
              </div>

            </div>

          </div>

          {/* Address Information */}
          <div className="bg-white rounded-2xl shadow-xl p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <MapPin className="w-5 h-5 mr-2 text-blue-600" />
              {t('addressInformation')}
            </h2>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('buildingNo')}</label>
                  <input
                    type="text"
                    name="buildingNo"
                    value={editData.buildingNo}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                    placeholder={t('buildingNoPlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{t('apartmentNo')}</label>
                  <input
                    type="text"
                    name="apartmentNo"
                    value={editData.apartmentNo}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                    placeholder={t('apartmentNoPlaceholder')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('streetName')}</label>
                <input
                  type="text"
                  name="streetName"
                  value={editData.streetName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                  placeholder={t('streetNamePlaceholder')}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('area')}</label>
                <select
                  name="area"
                  value={editData.area}
                  onChange={handleChange}
                  disabled={!isEditing}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                >
                  <option value="">{t('selectArea')}</option>
                  {areaOptions.map((area) => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Edit Button at Bottom */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full flex items-center justify-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors py-2 px-4 rounded-lg border border-blue-200 hover:bg-blue-50"
                >
                  <Edit className="w-4 h-4" />
                  <span>{t('editAddressInformation')}</span>
                </button>
              ) : (
                <div className="flex space-x-3">
                  <button
                    onClick={handleSave}
                    className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 px-6 rounded-xl hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Save className="w-4 h-4" />
                    <span>{t('saveChanges')}</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 flex items-center justify-center space-x-2 bg-white text-gray-700 py-3 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <X className="w-4 h-4" />
                    <span>{t('cancel')}</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Password & Payment */}
          <div className="space-y-8">
                         {/* Change Password */}
             <div className="bg-white rounded-2xl shadow-xl p-6">
               <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                 <Lock className="w-5 h-5 mr-2 text-blue-600" />
                 {t('changePassword')}
               </h2>

               <div className="space-y-4">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">{t('currentPassword')}</label>
                   <input
                     type="password"
                     name="currentPassword"
                     value={passwordData.currentPassword}
                     onChange={handlePasswordChange}
                     disabled={!isEditingPassword}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                     placeholder={t('enterCurrentPassword')}
                   />
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">{t('newPassword')}</label>
                   <input
                     type="password"
                     name="newPassword"
                     value={passwordData.newPassword}
                     onChange={handlePasswordChange}
                     disabled={!isEditingPassword}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                     placeholder={t('enterNewPassword')}
                   />
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">{t('confirmNewPassword')}</label>
                   <input
                     type="password"
                     name="confirmPassword"
                     value={passwordData.confirmPassword}
                     onChange={handlePasswordChange}
                     disabled={!isEditingPassword}
                     className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-50"
                     placeholder={t('confirmNewPassword')}
                   />
                 </div>
               </div>

               {/* Edit Button at Bottom */}
               <div className="mt-6 pt-6 border-t border-gray-200">
                 {!isEditingPassword ? (
                   <div className="space-y-3">
                     <button
                       onClick={() => setIsEditingPassword(true)}
                       className="w-full flex items-center justify-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors py-2 px-4 rounded-lg border border-blue-200 hover:bg-blue-50"
                     >
                       <Edit className="w-4 h-4" />
                       <span>{t('editPassword')}</span>
                     </button>

                   </div>
                 ) : (
                    <div className="flex space-x-3">
                      <button
                        onClick={handlePasswordUpdate}
                        className="flex-1 flex items-center justify-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 px-6 rounded-xl hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                      >
                        <Save className="w-4 h-4" />
                        <span>{t('updatePassword')}</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsEditingPassword(false);
                          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                        }}
                        className="flex-1 flex items-center justify-center space-x-2 bg-white text-gray-700 py-3 px-6 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all duration-200 font-medium shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                      >
                        <X className="w-4 h-4" />
                        <span>{t('cancel')}</span>
                      </button>
                    </div>
                 )}
               </div>
             </div>

          </div>
        </div>
      </div>

    </div>
  );
};

export default Profile;
