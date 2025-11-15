const fs = require('fs');
const path = require('path');

// List of files to update
const filesToUpdate = [
  'src/pages/DentalCareBooking.jsx',
  'src/pages/PatientDetails.jsx', 
  'src/pages/DoctorSelection.jsx',
  'src/components/BookingForm.jsx',
  'src/pages/Home.jsx',
  'src/components/Sidebar.jsx',
  'src/components/UserRequests.jsx',
  'src/components/UserBookingStatus.jsx',
  'src/pages/Dashboard.jsx',
  'src/components/AddDoctorModal.jsx',
  'src/pages/Terms.jsx',
  'src/pages/Services.jsx',
  'src/pages/BookingConfirmation.jsx',
  'src/components/Footer.jsx',
  'src/components/DoctorRequests.jsx',
  'src/pages/About.jsx',
  'src/pages/ServiceDetail.jsx',
  'src/pages/Login.jsx',
  'src/components/MiniSidebar.jsx',
  'src/pages/JoinTeam.jsx',
  'src/pages/FAQ.jsx',
  'src/pages/Contact.jsx',
  'src/pages/Signup.jsx',
  'src/components/ErrorBoundary.jsx',
  'src/pages/InstantCheckupBooking.jsx',
  'src/components/RTLWrapper.jsx',
  'src/components/TermsModal.jsx',
  'src/components/InstantCheckupButton.jsx',
  'src/components/Loader.jsx',
  'src/components/WalletEditForm.jsx',
  'src/components/DoctorBookings.jsx',
  'src/components/EquipmentRental.jsx',
  'src/components/DentalCareRequests.jsx',
  'src/components/ProtectedRoute.jsx',
  'src/components/BookingTimer.jsx'
];

filesToUpdate.forEach(filePath => {
  const fullPath = path.join(__dirname, filePath);
  
  if (fs.existsSync(fullPath)) {
    let content = fs.readFileSync(fullPath, 'utf8');
    
    // Update import statement
    content = content.replace(
      /import { useTranslation } from '\.\.\/contexts\/TranslationContext';/g,
      "import { useTranslation } from 'react-i18next';"
    );
    
    // Update destructuring from useTranslation
    content = content.replace(
      /const { language, changeLanguage, t, isRTL } = useTranslation\(\);/g,
      "const { i18n, t } = useTranslation();\n  const isRTL = i18n.language === 'ar';"
    );
    
    // Update changeLanguage calls
    content = content.replace(
      /changeLanguage\(/g,
      'i18n.changeLanguage('
    );
    
    // Update language references
    content = content.replace(
      /language === 'en'/g,
      "i18n.language === 'en'"
    );
    
    content = content.replace(
      /language === 'ar'/g,
      "i18n.language === 'ar'"
    );
    
    fs.writeFileSync(fullPath, content);
    console.log(`Updated ${filePath}`);
  } else {
    console.log(`File not found: ${filePath}`);
  }
});

console.log('Translation update completed!');

