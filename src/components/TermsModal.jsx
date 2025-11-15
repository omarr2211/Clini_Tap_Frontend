import React, { useState, useEffect } from 'react';
import { X, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TermsModal = ({ isOpen, onAccept }) => {
  const { t } = useTranslation();
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = document.documentElement.scrollTop;
      setHasScrolled(scrollTop > 100);
    };

    if (isOpen) {
      document.addEventListener('scroll', handleScroll);
      return () => document.removeEventListener('scroll', handleScroll);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] px-6 py-4 flex items-center justify-center">
          <h2 className="text-xl font-bold text-white">{t('termsConditions')}</h2>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="prose prose-sm max-w-none">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Welcome to {t('websiteName')}</h3>
            
            <p className="text-gray-700 mb-4">
              {t('agreeToTerms')}
            </p>

            <div className="space-y-4 text-sm text-gray-700">
              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('serviceDescription')}</h4>
                <p>{t('serviceDescriptionText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('medicalDisclaimer')}</h4>
                <p>{t('medicalDisclaimerText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('privacyDataProtection')}</h4>
                <p>{t('privacyDataProtectionText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('bookingCancellation')}</h4>
                <p>{t('bookingCancellationText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('paymentTerms')}</h4>
                <p>{t('paymentTermsText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('emergencySituations')}</h4>
                <p>{t('emergencySituationsText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('limitationLiability')}</h4>
                <p>{t('limitationLiabilityText')}</p>
              </div>

              <div>
                <h4 className="font-semibold text-[#135052] mb-2">{t('changesToTerms')}</h4>
                <p>{t('changesToTermsText')}</p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-[#ACC7C1]/20 rounded-lg border border-[#ACC7C1]">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-[#135052] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-[#135052] font-medium mb-1">{t('importantNotice')}</p>
                  <p className="text-gray-700 text-sm">
                    {t('acceptTermsNotice')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-center">
            <button
              onClick={onAccept}
              className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-8 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all font-semibold"
            >
              {t('acceptTermsConditions')}
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center mt-2">
            {t('mustAcceptTerms')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
