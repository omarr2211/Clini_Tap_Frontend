import React from 'react';
import { FileText, AlertTriangle, Scale, Phone, Mail, Calendar } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Terms = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="bg-gradient-to-br from-[#135052] to-[#ACC7C1] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
            <Scale className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-[#135052] to-[#ACC7C1] bg-clip-text text-transparent">
            {t('termsOfService')}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('termsSubtitle')}
          </p>
          <p className="text-sm text-gray-500 mt-4">
            {t('lastUpdated')}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="h-2 w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1]" />
          <div className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('agreementToTerms')}</h2>
              <p className="text-gray-700 leading-relaxed">
                {t('agreementToTermsText')}
              </p>
            </section>

            {/* Services Description */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <FileText className="w-6 h-6 text-[#135052]" />
                <h2 className="text-2xl font-bold text-[#135052]">{t('descriptionOfServices')}</h2>
              </div>
              <p className="text-gray-700 mb-4">
                {t('descriptionOfServicesText')}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>{t('generalMedicalConsultations')}</li>
                <li>{t('dentalCareAndOralHealth')}</li>
                <li>{t('physiotherapyAndRehabilitation')}</li>
                <li>{t('laboratoryTestingAndBloodWork')}</li>
                <li>{t('nursingCareAndMedication')}</li>
                <li>{t('diagnosticImagingServices')}</li>
                <li>{t('emergencyMedicalCare')}</li>
              </ul>
            </section>

            {/* Eligibility */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('eligibility')}</h2>
              <p className="text-gray-700 mb-4">
                {t('eligibilityText')}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>{t('beAtLeast18YearsOld')}</li>
                <li>{t('provideAccurateInformation')}</li>
                <li>{t('beLocatedWithinServiceArea')}</li>
                <li>{t('haveLegalCapacity')}</li>
                <li>{t('complyWithLaws')}</li>
              </ul>
            </section>

            {/* Booking and Appointments */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <Calendar className="w-6 h-6 text-[#135052]" />
                <h2 className="text-2xl font-bold text-[#135052]">{t('bookingAndAppointments')}</h2>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('appointmentScheduling')}</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>{t('appointmentsMustBeBooked')}</li>
                    <li>{t('weReserveRightToConfirm')}</li>
                    <li>{t('sameDayAppointmentsSubject')}</li>
                    <li>{t('emergencyServicesAvailable')}</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('cancellationPolicy')}</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>{t('cancellationsMustBeMade')}</li>
                    <li>{t('lateCancellationsMayIncur')}</li>
                    <li>{t('noShowsWillBeCharged')}</li>
                    <li>{t('emergencySituationsConsidered')}</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Payment Terms */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('paymentTerms')}</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('feesAndPayment')}</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>{t('paymentDueAtTime')}</li>
                    <li>{t('weAcceptCashCredit')}</li>
                    <li>{t('pricesSubjectToChange')}</li>
                    <li>{t('additionalChargesMayApply')}</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{t('insurance')}</h3>
                  <ul className="list-disc list-inside text-gray-700 space-y-1">
                    <li>{t('weWillBillInsurance')}</li>
                    <li>{t('youAreResponsibleForCoverage')}</li>
                    <li>{t('copaysAndDeductiblesDue')}</li>
                    <li>{t('nonCoveredServicesMustBePaid')}</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Patient Responsibilities */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('patientResponsibilities')}</h2>
              <p className="text-gray-700 mb-4">
                {t('patientResponsibilitiesText')}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>{t('provideAccurateMedicalInfo')}</li>
                <li>{t('followTreatmentPlans')}</li>
                <li>{t('maintainSafeEnvironment')}</li>
                <li>{t('respectOurStaff')}</li>
                <li>{t('payForServices')}</li>
                <li>{t('notifyChanges')}</li>
              </ul>
            </section>

            {/* Medical Disclaimer */}
            <section>
              <div className="flex items-center space-x-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-[#b45309]" />
                <h2 className="text-2xl font-bold text-[#135052]">{t('medicalDisclaimer')}</h2>
              </div>
              <div className="bg-[#ACC7C1]/20 border border-[#ACC7C1] rounded-lg p-4">
                <p className="text-gray-700 mb-4">
                  <strong>{t('importantMedicalInformation')}</strong>
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2">
                  <li>{t('servicesNotSubstitute')}</li>
                  <li>{t('call911ForEmergencies')}</li>
                  <li>{t('cannotGuaranteeOutcomes')}</li>
                  <li>{t('treatmentBasedOnInfo')}</li>
                  <li>{t('maintainOtherProviders')}</li>
                  <li>{t('someConditionsMayRequire')}</li>
                </ul>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('limitationOfLiability')}</h2>
              <p className="text-gray-700 mb-4">
                {t('limitationOfLiabilityText')}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>{t('liabilityLimitedToCost')}</li>
                <li>{t('notLiableForIndirect')}</li>
                <li>{t('maintainProfessionalInsurance')}</li>
                <li>{t('claimsMustBeReported')}</li>
              </ul>
            </section>

            {/* Privacy and Confidentiality */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('privacyAndConfidentiality')}</h2>
              <p className="text-gray-700">
                {t('privacyAndConfidentialityText')}
              </p>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('intellectualProperty')}</h2>
              <p className="text-gray-700">
                {t('intellectualPropertyText')}
              </p>
            </section>

            {/* Termination */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('termination')}</h2>
              <p className="text-gray-700 mb-4">
                {t('terminationText')}
              </p>
              <ul className="list-disc list-inside text-gray-700 space-y-2">
                <li>{t('violationOfTerms')}</li>
                <li>{t('fraudulentOrIllegalActivity')}</li>
                <li>{t('threateningOrAbusiveBehavior')}</li>
                <li>{t('nonPaymentOfFees')}</li>
                <li>{t('providingFalseInformation')}</li>
              </ul>
            </section>

            {/* Governing Law */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('governingLaw')}</h2>
              <p className="text-gray-700">
                {t('governingLawText')}
              </p>
            </section>

            {/* Changes to Terms */}
            <section>
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('changesToTerms')}</h2>
              <p className="text-gray-700">
                {t('changesToTermsText')}
              </p>
            </section>

            {/* Contact Information */}
            <section className="bg-[#ACC7C1]/20 rounded-lg p-6">
              <h2 className="text-2xl font-bold text-[#135052] mb-4">{t('contactInformation')}</h2>
              <p className="text-gray-700 mb-4">
                {t('contactInformationText')}
              </p>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-[#135052]" />
                  <span className="text-gray-700">{t('phoneNumber')}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-[#135052]" />
                  <span className="text-gray-700">{t('emailAddress')}</span>
                </div>
                <div className="flex items-start space-x-3">
                  <FileText className="w-5 h-5 text-[#135052] mt-0.5" />
                  <div className="text-gray-700">
                    <p>{t('legalDepartment')}</p>
                    <p>{t('websiteName')}</p>
                    <p>{t('healthcareDrive')}</p>
                    <p>{t('metroCityState')}</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
