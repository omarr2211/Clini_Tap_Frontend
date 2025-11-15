import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Filter, Calendar, Phone, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BookingForm from '../components/BookingForm';
import psychiatristImage from '../assets/pyschology.png';
import cardiologistImage from '../assets/cardiologist.png';
import surgeryImage from '../assets/sergon.png';
import orthopedicImage from '../assets/orthopedic.png';
import dentistImage from '../assets/dentist.png';
import physiotherapyImage from '../assets/physiotherapist.png';
import xrayImage from '../assets/xray.png';
import labTestImage from '../assets/lab test.png';
import nursingImage from '../assets/Nursing.png';
import gynecologyImage from '../assets/gynecology.png';
import pediatricianImage from '../assets/pediatrician.png';
import equipmentImage from '../assets/Rent Medical Equipments.png';
import entImage from '../assets/ENG.png';
import internalImage from '../assets/internal.png';
import dermatologistImage from '../assets/dematologist.png';

const Services = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState(null);

  const services = [
    // 1. Psychiatrist
    {
      id: 'psychiatrist',
      title: 'Psychiatrist',
      description: 'Mental health evaluation, therapy, and psychiatric care for emotional and psychological well-being',
      price: 'EGP 1,500',
      duration: '60-90 minutes',
      category: 'therapy',
      icon: '🧠',
      image: psychiatristImage,
      features: ['Mental health assessment', 'Therapy sessions', 'Medication management', 'Crisis intervention'],
      availability: 'Next day available'
    },
    // 2. Internal
    {
      id: 'internal',
      title: 'Internal Doctors',
      description: 'Specialized internal medicine physicians for adult healthcare and complex medical conditions',
      price: 'EGP 1,500',
      duration: '60-75 minutes',
      category: 'medical',
      icon: '🏥',
      image: internalImage,
      features: ['Internal medicine consultation', 'Disease management', 'Treatment planning', 'Follow-up care'],
      availability: 'Next day available'
    },
    // 3. Cardiologist
    {
      id: 'cardiologists',
      title: 'Cardiologists',
      description: 'Heart specialists providing comprehensive cardiac care, diagnosis, and treatment for cardiovascular conditions',
      price: 'EGP 1,500',
      duration: '60-90 minutes',
      category: 'medical',
      icon: '❤️',
      image: cardiologistImage,
      features: ['Cardiac examination', 'ECG monitoring', 'Heart disease management', 'Preventive cardiology'],
      availability: 'Next day available'
    },
    // 4. Surgeon
    {
      id: 'surgeon',
      title: 'Surgery',
      description: 'Specialized surgical procedures and consultations with experienced surgeons in the comfort of your home',
      price: 'EGP 1,500',
      duration: '90-180 minutes',
      category: 'medical',
      icon: '⚕️',
      image: surgeryImage,
      features: ['Surgical consultation', 'Pre-operative care', 'Post-operative monitoring', 'Recovery support'],
      availability: 'Next day available'
    },
    // 5. Orthopedic
    {
      id: 'orthopedic',
      title: 'Orthopedic',
      description: 'Bone and joint specialists providing treatment for musculoskeletal conditions and injuries',
      price: 'EGP 1,500',
      duration: '45-75 minutes',
      category: 'medical',
      icon: '🦴',
      image: orthopedicImage,
      features: ['Joint examination', 'Injury assessment', 'Treatment planning', 'Rehabilitation guidance'],
      availability: 'Same day available'
    },
    // 6. Dentist
    {
      id: 'dentist',
      title: 'Dental Care',
      description: 'Professional dental services with convenient booking - send a request and let available doctors accept',
      price: 'EGP 1,500',
      duration: '60-90 minutes',
      category: 'dental',
      icon: '🦷',
      image: dentistImage,
      features: ['Uber-like booking system', 'Dental examination', 'Teeth cleaning', 'Oral health assessment', 'Treatment planning'],
      availability: 'Same day available'
    },
    // 7. Physiotherapy
    {
      id: 'physiotherapy',
      title: 'Physiotherapy',
      description: 'Rehabilitation therapy and mobility exercises for injury recovery and pain management',
      price: 'EGP 1,500',
      duration: '60 minutes',
      category: 'therapy',
      icon: '🧘',
      image: physiotherapyImage,
      features: ['Movement assessment', 'Exercise therapy', 'Pain management', 'Recovery planning'],
      availability: 'Same day available'
    },
    // 8. X-Ray
    {
      id: 'x-ray',
      title: 'X-Ray',
      description: 'Mobile radiography and imaging services with portable X-ray equipment',
      price: 'EGP 1,500',
      duration: '30-45 minutes',
      category: 'diagnostic',
      icon: '🩻',
      image: xrayImage,
      features: ['Digital X-rays', 'Immediate results', 'Radiologist review', 'Report delivery'],
      availability: 'Next day available'
    },
    // 9. Blood Tests
    {
      id: 'blood-tests',
      title: 'Blood Tests',
      description: 'Laboratory blood work and diagnostic testing with home sample collection',
      price: 'EGP 1,500',
      duration: '15-30 minutes',
      category: 'diagnostic',
      icon: '🩸',
      image: labTestImage,
      features: ['Sample collection', 'Lab analysis', 'Digital results', 'Doctor consultation'],
      availability: 'Same day available'
    },
    // 10. Nursing
    {
      id: 'nursing',
      title: 'Nursing',
      description: 'Professional nursing care and medical assistance with qualified registered nurses',
      price: 'EGP 1,500',
      duration: '60-120 minutes',
      category: 'medical',
      icon: '👩‍⚕️',
      image: nursingImage,
      features: ['Wound care', 'Medication management', 'Vital signs monitoring', 'Patient education'],
      availability: 'Same day available'
    },
    // 10. Pediatrician
    {
      id: 'pediatrician',
      title: 'Pediatrician',
      description: 'Comprehensive pediatric care for children and infants with specialized child healthcare services',
      price: 'EGP 1,500',
      duration: '45-60 minutes',
      category: 'medical',
      icon: '👶',
      image: pediatricianImage,
      features: ['Child health checkup', 'Vaccination services', 'Growth monitoring', 'Parent consultation'],
      availability: 'Same day available'
    },
    // 11. Gynecology
    {
      id: 'gynecology-obstetrics',
      title: 'Gynecology and Obstetrics',
      description: 'Women\'s health specialists providing gynecological care, pregnancy care, and reproductive health services',
      price: 'EGP 1,500',
      duration: '60-90 minutes',
      category: 'medical',
      icon: '👩‍⚕️',
      image: gynecologyImage,
      features: ['Gynecological examination', 'Prenatal care', 'Family planning', 'Women\'s health screening'],
      availability: 'Next day available'
    },
    // 12. Otolaryngologist
    {
      id: 'otolaryngologist',
      title: 'Otolaryngologist',
      description: 'Specialized care for ear, nose, and throat conditions with advanced ENT treatment and surgery',
      price: 'EGP 1,500',
      duration: '60-90 minutes',
      category: 'medical',
      icon: '👂',
      image: entImage,
      features: ['ENT examination', 'Hearing tests', 'Sinus treatment', 'Surgical procedures'],
      availability: 'Next day available'
    },
    // 13. Dermatologist
    {
      id: 'dermatologist',
      title: 'Dermatologist',
      description: 'Skin specialists providing comprehensive dermatological care for skin conditions and cosmetic treatments',
      price: 'EGP 1,500',
      duration: '45-60 minutes',
      category: 'medical',
      icon: '🧴',
      image: dermatologistImage,
      features: ['Skin examination', 'Acne treatment', 'Skin cancer screening', 'Cosmetic procedures'],
      availability: 'Next day available'
    },
    // 14. GP
    {
      id: 'gp',
      title: 'GP',
      description: 'General practitioners providing comprehensive primary healthcare and medical consultations',
      price: 'EGP 1,500',
      duration: '30-45 minutes',
      category: 'medical',
      icon: '👨‍⚕️',
      features: ['General consultation', 'Health assessment', 'Prescription services', 'Referral coordination'],
      availability: 'Same day available'
    },
    // 15. Family Doctor
    {
      id: 'family-doctor',
      title: 'Family Doctor',
      description: 'Comprehensive family healthcare for all ages with personalized medical care and preventive services',
      price: 'EGP 1,500',
      duration: '45-60 minutes',
      category: 'medical',
      icon: '👨‍👩‍👧‍👦',
      features: ['Family health checkup', 'Preventive care', 'Chronic disease management', 'Health education'],
      availability: 'Same day available'
    },
    // 16. Rent Medical Equipment
    {
      id: 'rent-equipment',
      title: 'Rent Medical Equipment',
      description: 'Rent professional medical equipment for home use with delivery, setup, and maintenance included',
      price: 'EGP 1,500',
      duration: 'Same day delivery',
      category: 'equipment',
      icon: '🩺',
      image: equipmentImage,
      features: ['Equipment delivery', 'Professional setup', 'Maintenance support', 'Flexible rental periods'],
      availability: 'Same day available'
    }
  ];

  const getLocalizedTitle = (service) => {
    switch (service.id) {
      case 'psychiatrist':
        return t('psychiatrist');
      case 'internal':
        return t('internalDoctors');
      case 'cardiologists':
        return t('cardiologists');
      case 'surgeon':
        return t('surgery');
      case 'orthopedic':
        return t('orthopedic');
      case 'familyDoctor':
        return t('familyDoctor');
      case 'dentist':
        return t('dentist');
      case 'x-ray':
        return t('xray');
      case 'bloodTests':
        return t('bloodTests');
      case 'nursing':
        return t('nursing');
      case 'physiotherapy':
        return t('physiotherapy');
      case 'pediatrician':
        return t('pediatrician');
      case 'otolaryngologist':
        return t('otolaryngologist');
      case 'dermatologist':
        return t('dermatologist');
      case 'gp':
        return t('gp');
      case 'gynecology':
        return t('gynecology');
      case 'rentMedicalEquipment':
        return t('rentMedicalEquipment');
      case 'blood-tests':
        return t('bloodTests');
      case 'gynecology-obstetrics':
        return t('gynecology');
      case 'family-doctor':
        return t('familyDoctor');
      case 'rent-equipment':
        return t('rentMedicalEquipment');
      default:
        return service.title;
    }
  };

  const categories = [
    { id: 'all', name: t('allServices') },
    { id: 'medical', name: t('medical') },
    { id: 'dental', name: t('dental') },
    { id: 'therapy', name: t('therapy') },
    { id: 'diagnostic', name: t('diagnostic') },
    { id: 'equipment', name: t('equipment') }
  ];

  // Exclusive services that get special styling
  const exclusiveServices = ['dentist', 'psychiatrist', 'family-doctor', 'x-ray'];

  const filteredServices = services.filter(service => {
    const displayTitle = getLocalizedTitle(service);
    const matchesSearch = displayTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          service.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleBookNow = (service) => {
    // Check if we have booking data from DoctorSelection
    if (location.state?.bookingData) {
      setBookingData(location.state.bookingData);
      setShowBookingForm(true);
    } else {
      // For blood tests, X-rays, nursing, and dental care, redirect to WhatsApp
      if (service.id === 'blood-tests' || service.id === 'x-ray' || service.id === 'nursing' || service.id === 'dentist') {
        const message = `Hello! I'm interested in booking ${getLocalizedTitle(service)} service. Please provide me with more information about availability and pricing.`;
        const whatsappUrl = `https://wa.me/201044225388?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, '_blank');
        return;
      }
      
      // For other services, navigate to doctor selection with service info
      navigate('/doctor-selection', { state: { selectedService: service } });
    }
  };

  // Check for booking data on component mount
  useEffect(() => {
    if (location.state?.bookingData) {
      setBookingData(location.state.bookingData);
      setShowBookingForm(true);
    }
  }, [location.state]);

  return (
    <div className="min-h-screen">
      {/* Gradient Header Section */}
      <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] py-6 sm:py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          {/* Header */}
          <div className="text-center mb-6 sm:mb-8 md:mb-12">
            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-3 md:mb-4">{t('ourMedicalServices')}</h1>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/90 max-w-3xl mx-auto px-2">
              {t('servicesSubtitle')}
            </p>
          </div>

          {/* Search and Filter */}
          <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-3 sm:p-4 md:p-6 mb-4 sm:mb-6 md:mb-8">
            <div className="flex flex-col md:flex-row gap-3 sm:gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-2 sm:left-3 top-2 sm:top-3 w-4 sm:w-5 h-4 sm:h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder={t('searchServices')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#29344D] focus:border-transparent"
                />
              </div>

              <div className="relative">
                <Filter className="absolute left-2 sm:left-3 top-2 sm:top-3 w-4 sm:w-5 h-4 sm:h-5 text-gray-400" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="pl-8 sm:pl-10 pr-6 sm:pr-8 py-2 sm:py-3 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#29344D] focus:border-transparent appearance-none bg-white w-full md:min-w-[200px]"
                >
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="bg-white py-6 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">

        {/* Services Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1 sm:gap-2 md:gap-3 lg:gap-4">
          {filteredServices.map((service) => {
            const isWhatsAppService = service.id === 'blood-tests' || service.id === 'x-ray' || service.id === 'nursing' || service.id === 'dentist';
            
            return (
              <div
                key={service.id}
                onClick={() => handleBookNow(service)}
                className="relative bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col justify-between p-3 sm:p-4 md:p-6 w-full h-[160px] sm:h-[200px] md:h-[240px] lg:h-[280px] border-2 border-transparent hover:border-[#29344D] transform hover:-translate-y-0.5 cursor-pointer"
              >
                {/* WhatsApp Badge for Blood Tests, X-rays, and Nursing */}
                {isWhatsAppService && (
                  <div className="absolute top-2 sm:top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs sm:text-sm font-bold px-2 sm:px-3 md:px-4 py-1 sm:py-2 rounded-full shadow-lg z-10 whitespace-nowrap flex items-center space-x-1 sm:space-x-2">
                    <MessageCircle className="w-4 h-4" />
                    <span>{t('contactOurTeam')}</span>
                  </div>
                )}
                
                {/* Main Content */}
                <div className="flex-1 flex flex-col justify-center items-center pt-4 sm:pt-6 md:pt-8">
                  <div className="mb-2 sm:mb-3">
                    {service.image ? (
                      <img 
                        src={service.image} 
                        alt={service.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 md:w-22 md:h-22 lg:w-24 lg:h-24 object-contain"
                      />
                    ) : (
                      <div className="text-3xl sm:text-4xl md:text-5xl">{service.icon}</div>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base md:text-lg font-semibold text-gray-900 group-hover:text-[#29344D] transition-colors text-center leading-tight">{getLocalizedTitle(service)}</h3>
                </div>
                
                {/* Contact Team / Book Now Button */}
                <div className="flex justify-end pt-2 sm:pt-3 md:pt-4">
                  <button 
                    onClick={() => handleBookNow(service)}
                    className="px-2 sm:px-3 md:px-4 py-1 sm:py-2 rounded-md sm:rounded-lg transition-all duration-200 text-xs sm:text-sm font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white hover:from-[#0f3d42] hover:to-[#9bb3ad]"
                  >
                    {isWhatsAppService ? (
                      <>
                        <MessageCircle className="w-4 h-4 inline mr-1" />
                        {t('contactTeam')}
                      </>
                    ) : (
                      t('bookNow')
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12">
            <Search className="w-12 h-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('noServicesFound')}</h3>
            <p className="text-gray-600">{t('noServicesFoundDesc')}</p>
          </div>
        )}

        {/* Customer Service Help Panel */}
        <div className="mt-8 sm:mt-12 md:mt-16 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8">
          <div className="flex items-start space-x-3 sm:space-x-4">
            <div className="flex-shrink-0">
              <MessageCircle className="w-6 h-6 sm:w-7 sm:h-7 text-green-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
                Need Help Booking?
              </h2>
              <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-5">
                Can't book or don't know how? Our customer service team is here to help!
              </p>
              
              {/* WhatsApp Contact Button */}
              <div className="mb-4 sm:mb-5">
                <a
                  href="https://wa.me/201044225388?text=Hello, I need help with booking an appointment. I can't complete the booking process."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 bg-green-600 text-white px-4 sm:px-5 md:px-6 py-2 sm:py-3 rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base font-semibold"
                >
                  <MessageCircle className="w-4 sm:w-5 h-4 sm:h-5" />
                  <span>Contact Customer Service</span>
                </a>
              </div>

              {/* Quick Booking Steps */}
              <div className="bg-white rounded-lg p-3 sm:p-4 border border-gray-200">
                <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-2 sm:mb-3">Quick Booking Steps:</h3>
                <ol className="text-xs sm:text-sm text-gray-600 space-y-1 sm:space-y-2">
                  <li className="flex items-start space-x-2 sm:space-x-3">
                    <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">1</span>
                    <span>Click "Book Now" on your desired service</span>
                  </li>
                  <li className="flex items-start space-x-2 sm:space-x-3">
                    <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">2</span>
                    <span>Select your preferred doctor and time slot</span>
                  </li>
                  <li className="flex items-start space-x-2 sm:space-x-3">
                    <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">3</span>
                    <span>Fill in your details and any special requirements</span>
                  </li>
                  <li className="flex items-start space-x-2 sm:space-x-3">
                    <span className="flex-shrink-0 w-4 h-4 sm:w-5 sm:h-5 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-semibold">4</span>
                    <span>Confirm your booking and wait for confirmation</span>
                  </li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        {/* Instant Check Up Contact - HIDDEN FOR NOW */}
        {/* 
        <div className="mt-8 sm:mt-12 md:mt-16 bg-[#D93831] rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 text-center">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white mb-2 sm:mb-3 md:mb-4">{t('needInstantCheckup')}</h2>
          <p className="text-red-100 mb-4 sm:mb-5 md:mb-6 text-sm sm:text-base">{t('instantCheckupSubtitle')}</p>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <a href="tel:+1234567890" className="bg-white text-[#D93831] px-4 sm:px-5 md:px-6 py-2 sm:py-3 rounded-lg hover:bg-gray-100 transition-colors font-semibold inline-flex items-center justify-center space-x-2 text-sm sm:text-base">
              <Phone className="w-4 sm:w-5 h-4 sm:h-5" />
              <span>{t('callInstantCheckupLine')}</span>
            </a>
            <Link to="/instant-checkup-booking" className="bg-white text-[#D93831] px-4 sm:px-5 md:px-6 py-2 sm:py-3 rounded-lg hover:bg-gray-100 transition-colors font-semibold inline-flex items-center justify-center space-x-2 text-sm sm:text-base">
              <Calendar className="w-4 sm:w-5 h-4 sm:h-5" />
              <span>{t('bookInstantCheckupVisit')}</span>
            </Link>
          </div>
        </div>
        */}


        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && bookingData && (
        <BookingForm
          bookingData={bookingData}
          onClose={() => {
            setShowBookingForm(false);
            setBookingData(null);
            // Clear the location state
            navigate('/services', { replace: true });
          }}
        />
      )}
    </div>
  );
};

export default Services;
