import React from 'react';
import { Stethoscope, Award, Clock, Shield, Heart, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const JoinTeam = () => {
  const { t } = useTranslation();
  
  return (
    <div className="min-h-screen">
      {/* Hero Section with Gradient */}
      <section className="bg-gradient-to-br from-[#135052] to-[#ACC7C1] text-white py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-8">
              {t('joinOurMedicalTeam', { defaultValue: 'Join Our Medical Team' })}
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto leading-relaxed mb-8">
              {t('joinOurMedicalTeamDescription', { 
                websiteName: t('websiteName', { defaultValue: 'CliniTap' }),
                defaultValue: 'Are you a qualified doctor looking to make a difference? Join CliniTap and become part of our growing team of healthcare professionals.'
              })}
            </p>
            <div className="w-24 h-1 bg-white/30 mx-auto rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Join Our Team Section */}
      <section className="py-16 bg-gradient-to-br from-[#ACC7C1]/10 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{t('whyJoinWebsiteName', { 
                  websiteName: t('websiteName', { defaultValue: 'CliniTap' }),
                  defaultValue: 'Why Join CliniTap?'
                })}</h3>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="bg-[#ACC7C1]/20 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Award className="w-4 h-4 text-[#135052]" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('competitiveCompensation', { defaultValue: 'Competitive Compensation' })}</h4>
                      <p className="text-gray-600 text-sm">{t('competitiveCompensationDesc', { defaultValue: 'Attractive salary packages with performance bonuses' })}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="bg-[#ACC7C1]/20 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Clock className="w-4 h-4 text-[#135052]" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('flexibleSchedule', { defaultValue: 'Flexible Schedule' })}</h4>
                      <p className="text-gray-600 text-sm">{t('flexibleScheduleDesc', { defaultValue: 'Choose your working hours and availability' })}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="bg-[#ACC7C1]/20 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Shield className="w-4 h-4 text-[#135052]" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('professionalSupport', { defaultValue: 'Professional Support' })}</h4>
                      <p className="text-gray-600 text-sm">{t('professionalSupportDesc', { defaultValue: 'Full administrative and technical support' })}</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="bg-[#ACC7C1]/20 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      <Heart className="w-4 h-4 text-[#135052]" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{t('makeADifference', { defaultValue: 'Make a Difference' })}</h4>
                      <p className="text-gray-600 text-sm">{t('makeADifferenceDesc', { defaultValue: 'Help patients in the comfort of their homes' })}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] rounded-2xl p-8 text-white">
                  <h3 className="text-2xl font-bold mb-4">{t('readyToJoin', { defaultValue: 'Ready to Join?' })}</h3>
                  <p className="text-white/80 mb-6">
                    {t('sendUsYourCV', { defaultValue: "Send us your CV and we'll get back to you within 24 hours" })}
                  </p>
                  <a
                    href={`https://wa.me/201044225388?text=${encodeURIComponent(t('joinTeamWhatsAppMessage', { 
                      websiteName: t('websiteName', { defaultValue: 'CliniTap' }),
                      defaultValue: "Hello! I'm interested in joining the CliniTap medical team as a doctor. Please provide me with more information about the application process."
                    }))}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-white text-[#135052] px-8 py-4 rounded-lg hover:bg-gray-100 transition-all duration-300 font-semibold text-lg inline-flex items-center space-x-2"
                  >
                    <span>{t('applyNow', { defaultValue: 'Apply Now' })}</span>
                    <ArrowRight className="w-5 h-5" />
                  </a>
                </div>
                <p className="text-sm text-gray-500 mt-4">
                  {t('orCallUsDirectly', { defaultValue: 'Or call us directly:' })} <strong>+201044225388</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Additional Information Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('whatWeAreLookingFor', { defaultValue: "What We're Looking For" })}</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('whatWeAreLookingForDesc', { defaultValue: "We're seeking dedicated healthcare professionals who share our vision of providing exceptional home healthcare services." })}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-[#ACC7C1]/10 rounded-2xl">
              <div className="bg-[#135052] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Stethoscope className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('medicalExpertise', { defaultValue: 'Medical Expertise' })}</h3>
              <p className="text-gray-600">{t('medicalExpertiseDesc', { defaultValue: 'Licensed doctors with experience in their respective specialties' })}</p>
            </div>

            <div className="text-center p-6 bg-[#ACC7C1]/10 rounded-2xl">
              <div className="bg-[#135052] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('compassionateCare', { defaultValue: 'Compassionate Care' })}</h3>
              <p className="text-gray-600">{t('compassionateCareDesc', { defaultValue: 'Professionals who prioritize patient comfort and well-being' })}</p>
            </div>

            <div className="text-center p-6 bg-[#ACC7C1]/10 rounded-2xl">
              <div className="bg-[#135052] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{t('professionalStandards', { defaultValue: 'Professional Standards' })}</h3>
              <p className="text-gray-600">{t('professionalStandardsDesc', { defaultValue: 'Commitment to maintaining high medical and ethical standards' })}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Application Process Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t('applicationProcess', { defaultValue: 'Application Process' })}</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t('simpleStepsToJoin', { defaultValue: 'Simple steps to join our team' })}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('contactUs', { defaultValue: 'Contact Us' })}</h3>
              <p className="text-gray-600">{t('reachOutViaWhatsApp', { defaultValue: 'Reach out via WhatsApp or phone call' })}</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('submitCV', { defaultValue: 'Submit CV' })}</h3>
              <p className="text-gray-600">{t('shareYourResume', { defaultValue: 'Share your resume and credentials' })}</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('interview', { defaultValue: 'Interview' })}</h3>
              <p className="text-gray-600">{t('meetWithOurTeam', { defaultValue: 'Meet with our team for discussion' })}</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#135052] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl font-bold">4</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('joinTeam', { defaultValue: 'Join Team' })}</h3>
              <p className="text-gray-600">{t('startYourJourney', { 
                websiteName: t('websiteName', { defaultValue: 'CliniTap' }),
                defaultValue: 'Start your journey with CliniTap'
              })}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default JoinTeam;
