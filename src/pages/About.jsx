import React from 'react';
import { useTranslation } from 'react-i18next';

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-[#135052] to-[#ACC7C1] text-white py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">{t('aboutHeroTitle') || `About ${t('websiteName')}`}</h1>
            <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed mb-4">
              {t('aboutIntro1')}
            </p>
            <p className="text-lg md:text-xl text-white/90 max-w-3xl mx-auto leading-relaxed">
              {t('aboutIntro2')}
            </p>
            <div className="w-24 h-1 bg-white/30 mx-auto rounded-full mt-8"></div>
          </div>
        </div>
      </section>

      {/* Vision */}
      <section className="py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-4">{t('aboutVisionTitle')}</h2>
          <p className="text-gray-700 leading-relaxed text-base md:text-lg">{t('aboutVisionText')}</p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-0 md:py-2">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-4">{t('aboutMissionTitle')}</h2>
          <div className="space-y-4">
            <p className="text-gray-700 leading-relaxed text-base md:text-lg">{t('aboutMissionText1')}</p>
            <p className="text-gray-700 leading-relaxed text-base md:text-lg">{t('aboutMissionText2')}</p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 md:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-8">{t('aboutCoreValuesTitle')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('aboutCoreValue1Title')}</h3>
              <p className="text-gray-700">{t('aboutCoreValue1Text')}</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('aboutCoreValue2Title')}</h3>
              <p className="text-gray-700">{t('aboutCoreValue2Text')}</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('aboutCoreValue3Title')}</h3>
              <p className="text-gray-700">{t('aboutCoreValue3Text')}</p>
            </div>
            <div className="p-6 rounded-xl border border-gray-200 bg-gray-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('aboutCoreValue4Title')}</h3>
              <p className="text-gray-700">{t('aboutCoreValue4Text')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
