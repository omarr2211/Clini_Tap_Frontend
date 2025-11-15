import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, Clock, Star, CheckCircle, Phone, MessageCircle, ArrowLeft, Users, Shield, Award } from 'lucide-react';
import EquipmentRental from '../components/EquipmentRental';
import { useTranslation } from 'react-i18next';

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const { t, i18n } = useTranslation();

  const getLocalizedServiceTitle = (serviceId) => {
    switch (serviceId) {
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
      case 'gp':
        return t('gp');
      case 'gynecology':
        return t('gynecology');
      case 'rentMedicalEquipment':
        return t('rentMedicalEquipment');
      default:
        return serviceId;
    }
  };

  const services = {
    // Matches Services page IDs
    "Medicine": {
      title: t('medicine'),
      description: t('medicineDescription'),
      longDescription: t('medicineLongDescription'),
      features: [
        t('fullClinicalExamination'),
        t('vitalSignsAssessment'),
        t('diagnosisTreatmentPlan'),
        t('digitalPrescription')
      ],
      process: [
        t('choosePreferredTime'),
        t('doctorArrivesPrepared'),
        t('assessmentTreatment'),
        t('followUpDigitalReport')
      ],
      benefits: [
        t('skipWaitingRooms'),
        t('topRatedDoctors'),
        t('careAtYourHome')
      ],
      price: "EGP —",
      duration: "45-60 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/6749775/pexels-photo-6749775.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "dental-care": {
      title: "Dental Care",
      description: "Professional dental services at home",
      longDescription: "In-home dental services including cleaning, basic treatments, urgent pain relief, and personalized consultation.",
      features: [
        "Cleaning & polish",
        "Cavity check",
        "Pain relief & guidance"
      ],
      process: [
        "Book your slot",
        "Dentist arrives equipped",
        "Care & treatment",
        "Aftercare instructions"
      ],
      benefits: [
        "Family friendly",
        "Anxiety-reducing",
        "No commute"
      ],
      price: "EGP —",
      duration: "60-90 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/3845763/pexels-photo-3845763.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "physiotherapy": {
      title: "Physiotherapy",
      description: "Rehabilitation therapy and mobility exercises",
      longDescription: "Recover faster with evidence-based physio delivered at home. Personalized programs for back pain, injury rehab, and mobility.",
      features: [
        "Movement assessment",
        "Targeted exercises",
        "Pain management"
      ],
      process: [
        "Assessment & goals",
        "Guided exercise session",
        "Progress plan & tips"
      ],
      benefits: [
        "1:1 expert care",
        "Convenient at home",
        "Sustained recovery"
      ],
      price: "EGP —",
      duration: "60 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/3825586/pexels-photo-3825586.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "blood-tests": {
      title: "Blood Tests",
      description: "Laboratory blood work with home sample collection",
      longDescription: "Certified phlebotomists collect samples at your home. Results are delivered digitally with doctor review when needed.",
      features: [
        "Home sample collection",
        "Fast digital results",
        "Doctor consultation (optional)"
      ],
      process: [
        "Select tests & time",
        "Sample collection at home",
        "Lab processing & results"
      ],
      benefits: [
        "Same-day available",
        "Minimally invasive",
        "Secure results"
      ],
      price: "EGP —",
      duration: "15-30 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/1511679/pexels-photo-1511679.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "Ambulance": {
      title: "Ambulance Services",
      description: "24/7 ambulance response and transport",
      longDescription: "Fast, reliable ambulance services staffed by trained medical professionals for safe transport and emergency response.",
      features: [
        "Rapid response",
        "Skilled paramedics",
        "Safe transport"
      ],
      process: [
        "Call or request",
        "Team dispatched",
        "Onsite stabilization & transport"
      ],
      benefits: [
        "24/7 availability",
        "Wide service area",
        "Coordinated care"
      ],
      price: "EGP —",
      duration: "60-120 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/1720198/pexels-photo-1720198.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "x-ray": {
      title: "X-Ray Services",
      description: "Mobile radiography and imaging",
      longDescription: "Portable X-ray services at your doorstep with radiologist review and digital reports.",
      features: [
        "Portable X-ray",
        "Immediate imaging",
        "Radiologist report"
      ],
      process: [
        "Schedule home visit",
        "Imaging performed",
        "Report delivered"
      ],
      benefits: [
        "No travel needed",
        "Fast results",
        "Clinical accuracy"
      ],
      price: "EGP —",
      duration: "30-45 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/327920/pexels-photo-327920.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "nursing": {
      title: "Nursing Services",
      description: "Professional nursing care at home",
      longDescription: "Qualified registered nurses provide comprehensive medical care and assistance in the comfort of your home.",
      features: [
        "Wound care & dressing",
        "Medication management",
        "Vital signs monitoring",
        "Patient education"
      ],
      process: [
        "Schedule nursing visit",
        "Assessment & care provided",
        "Follow-up planning"
      ],
      benefits: [
        "Professional care at home",
        "Personalized attention",
        "Continuity of care"
      ],
      price: "EGP —",
      duration: "60-120 minutes",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/4173251/pexels-photo-4173251.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    "rent-equipment": {
      title: "Rent Medical Equipment",
      description: "Professional medical equipment rental",
      longDescription: "Rent professional medical equipment for home use with delivery, setup, and maintenance included. Perfect for patients who need medical equipment for short-term or long-term care.",
      features: [
        "Equipment delivery",
        "Professional setup",
        "Maintenance support",
        "Flexible rental periods"
      ],
      process: [
        "Select equipment",
        "Schedule delivery",
        "Professional setup",
        "Ongoing support"
      ],
      benefits: [
        "No purchase needed",
        "Professional maintenance",
        "Flexible terms",
        "Home delivery"
      ],
      price: "EGP —",
      duration: "Same day delivery",
      icon: <Calendar className="w-8 h-8 text-blue-600" />,
      image: "https://images.pexels.com/photos/3376790/pexels-photo-3376790.jpeg?auto=compress&cs=tinysrgb&w=800"
    }
  };

  const service = services[serviceId];

  if (!service) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Service Not Found</h1>
            <p className="text-gray-600 mb-8">The requested service could not be found.</p>
            <Link
              to="/services"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
            >
              View All Services
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Special handling for rent-equipment service
  if (serviceId === 'rent-equipment') {
    return <EquipmentRental />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link
            to="/services"
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('backToServices')}</span>
          </Link>
          <div className="flex items-center space-x-4">
            <div className="text-4xl">{service.icon}</div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{getLocalizedServiceTitle(serviceId)}</h1>
              <p className="text-xl text-gray-600 mt-2">{service.description}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-2xl overflow-hidden">
              <img
                src={service.image}
                alt={getLocalizedServiceTitle(serviceId)}
                className="w-full h-64 object-cover"
              />
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('aboutThisService')}</h2>
              <p className="text-gray-700 leading-relaxed">{service.longDescription}</p>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('whatsIncluded')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {service.features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('howItWorks')}</h2>
              <div className="space-y-4">
                {service.process.map((step, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 pt-1">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('benefitsOfHomeService')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {service.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <Star className="w-5 h-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="text-center mb-6">
                <div className="text-3xl font-bold text-blue-600 mb-2">{service.price}</div>
              </div>

              <Link
                to="/services"
                className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-center block mb-4"
              >
                <Calendar className="w-5 h-5 inline mr-2" />
                View All Services
              </Link>

              <div className="space-y-3">
                <a
                  href="tel:+201044225388"
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors font-semibold text-center block flex items-center justify-center space-x-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
                <a
                  href="https://wa.me/201044225388"
                  className="w-full bg-green-500 text-white py-3 rounded-lg hover:bg-green-600 transition-colors font-semibold text-center block flex items-center justify-center space-x-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Choose Us</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Shield className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">Licensed Professionals</p>
                    <p className="text-sm text-gray-600">Certified and experienced</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <Users className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">500+ Happy Patients</p>
                    <p className="text-sm text-gray-600">Trusted by families</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="bg-yellow-100 p-2 rounded-lg">
                    <Award className="w-5 h-5 text-yellow-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">4.9 Star Rating</p>
                    <p className="text-sm text-gray-600">Excellent service quality</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-red-900 mb-2">Emergency Service</h3>
              <p className="text-red-700 text-sm mb-4">
                Need immediate medical attention? Our emergency team is available 24/7.
              </p>
              <a
                href="tel:+201044225388"
                className="w-full bg-red-600 text-white py-3 rounded-lg hover:bg-red-700 transition-colors font-semibold text-center block"
              >
                Emergency Call
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
