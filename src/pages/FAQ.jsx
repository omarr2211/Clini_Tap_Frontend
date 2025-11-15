import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Phone, MessageCircle, Mail, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const FAQ = () => {
  const { t } = useTranslation();
  const [openItems, setOpenItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const toggleItem = (index) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const faqData = [
    {
      category: t('generalQuestions'),
      questions: [
        {
          question: t('whatIsClinitap'),
          answer: t('whatIsClinitapAnswer')
        },
        {
          question: t('whatAreasDoYouServe'),
          answer: t('whatAreasDoYouServeAnswer')
        },
        {
          question: t('howDoIBookHomeVisit'),
          answer: t('howDoIBookHomeVisitAnswer')
        },
        {
          question: t('areMedicalProfessionalsLicensed'),
          answer: t('areMedicalProfessionalsLicensedAnswer')
        }
      ]
    },
    {
      category: t('servicesPricing'),
      questions: [
        {
          question: "What services do you offer?",
          answer: "We offer a comprehensive range of medical services including general check-ups, dental care, physiotherapy, blood tests, nursing care, X-ray services, and emergency visits."
        },
        {
          question: "How much do your services cost?",
          answer: "Our pricing varies by service type. General check-ups start from $80, dental care from $120, physiotherapy from $100, blood tests from $60, nursing care from $90, and X-ray services from $150. Contact us for detailed pricing."
        },
        {
          question: "Do you accept insurance?",
          answer: "Yes, we work with most major insurance providers. We'll help you understand your coverage and handle the billing process to make healthcare affordable and accessible."
        },
        {
          question: "Can I get same-day service?",
          answer: "Yes, we offer same-day service for many of our medical services, subject to availability. Emergency services are available 24/7."
        }
      ]
    },
    {
      category: t('appointmentsScheduling'),
      questions: [
        {
          question: "How far in advance should I book?",
          answer: "While we offer same-day service when available, we recommend booking 24-48 hours in advance to ensure your preferred time slot. Emergency services are available immediately."
        },
        {
          question: "Can I reschedule or cancel my appointment?",
          answer: "Yes, you can reschedule or cancel your appointment up to 4 hours before the scheduled time without any charges. Please contact us as soon as possible to make changes."
        },
        {
          question: "What if I need to change my appointment time?",
          answer: "You can change your appointment time by calling us, using our website, or sending a WhatsApp message. We'll do our best to accommodate your new preferred time."
        },
        {
          question: "Do you provide emergency services?",
          answer: "Yes, we provide 24/7 emergency medical services. Call our emergency line immediately for urgent medical situations that require immediate attention."
        }
      ]
    },
    {
      category: t('safetyQuality'),
      questions: [
        {
          question: "What safety measures do you follow?",
          answer: "We follow strict safety protocols including sanitization of equipment, use of personal protective equipment, and adherence to all health guidelines. Patient safety is our top priority."
        },
        {
          question: "How do you ensure quality of care?",
          answer: "We maintain quality through rigorous professional screening, continuous training, regular quality assessments, and patient feedback monitoring. All our professionals are regularly evaluated."
        },
        {
          question: "What equipment do you bring?",
          answer: "Our professionals bring all necessary medical equipment for your specific service, including portable diagnostic tools, treatment supplies, and safety equipment. Everything is sanitized and ready for use."
        },
        {
          question: "How do you handle medical records?",
          answer: "We maintain secure digital health records that integrate with your existing healthcare providers. All medical information is kept confidential and secure according to healthcare privacy regulations."
        }
      ]
    },
    {
      category: t('paymentBilling'),
      questions: [
        {
          question: "What payment methods do you accept?",
          answer: "We accept cash, credit cards, debit cards, and direct insurance billing. Payment can be made at the time of service or through our secure online portal."
        },
        {
          question: "When do I need to pay?",
          answer: "Payment is typically due at the time of service. For insurance patients, we'll bill your insurance directly and you'll only pay your copay or deductible amount."
        },
        {
          question: "Do you provide receipts?",
          answer: "Yes, we provide detailed receipts for all services that can be used for insurance reimbursement or tax purposes. Digital receipts are sent via email immediately after service."
        },
        {
          question: "What if my insurance doesn't cover the service?",
          answer: "We'll inform you of any costs not covered by insurance before the service. We also offer flexible payment options and can discuss payment plans for larger services."
        }
      ]
    }
  ];

  // Derived list based on search/category
  const filteredData = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return faqData
      .filter((cat) => activeCategory === 'All' || cat.category === activeCategory)
      .map((cat) => ({
        ...cat,
        questions: normalized
          ? cat.questions.filter((q) =>
              (q.question + ' ' + q.answer).toLowerCase().includes(normalized)
            )
          : cat.questions
      }))
      .filter((cat) => cat.questions.length > 0);
  }, [faqData, searchTerm, activeCategory]);

  const expandAll = () => {
    const allIds = [];
    filteredData.forEach((c, ci) => c.questions.forEach((_, qi) => allIds.push(ci * 100 + qi)));
    setOpenItems(allIds);
  };

  const collapseAll = () => setOpenItems([]);

  const { isRTL } = useTranslation();

  return (
    <div className="min-h-screen bg-white py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            {t('frequentlyAskedQuestions')}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('faqSubtitle')}
          </p>
        </div>

        {/* Tools: Search, Category pills, Expand/Collapse */}
        <div className="mb-10 space-y-4">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t('searchQuestionsOrAnswers')}
                className="w-full pl-9 pr-9 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {searchTerm && (
                <button
                  aria-label={t('clearSearch')}
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button onClick={expandAll} className="hidden sm:inline-flex bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-3 rounded-lg hover:from-[#135052]/90 hover:to-[#ACC7C1]/90 transition-all">
              {t('expandAll')}
            </button>
            <button onClick={collapseAll} className="hidden sm:inline-flex bg-gray-100 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-200 transition-colors">
              {t('collapseAll')}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', ...faqData.map((c) => c.category)].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  activeCategory === cat
                    ? 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white border-transparent'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Sections */}
        <div className="space-y-8">
          {filteredData.map((category, categoryIndex) => (
            <div key={categoryIndex} className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] px-6 py-4">
                <h2 className="text-xl font-semibold text-white">{category.category}</h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {category.questions.map((item, itemIndex) => {
                  const globalIndex = categoryIndex * 100 + itemIndex;
                  const isOpen = openItems.includes(globalIndex);
                  
                  return (
                    <div key={itemIndex}>
                      <button
                        onClick={() => toggleItem(globalIndex)}
                        className="w-full px-6 py-4 text-left hover:bg-gray-50 transition-colors focus:outline-none focus:bg-gray-50"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="text-lg font-medium text-gray-900 pr-4">
                            {item.question}
                          </h3>
                          {isOpen ? (
                            <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                          )}
                        </div>
                      </button>
                      
                      {isOpen && (
                        <div className="px-6 pb-4">
                          <p className="text-gray-700 leading-relaxed mb-3">
                            {item.answer}
                          </p>
                          <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-500">{t('wasThisHelpful')}</span>
                            <button className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200">{t('yes')}</button>
                            <button className="px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200">{t('no')}</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-16 bg-gradient-to-r from-[#135052] to-[#ACC7C1] rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            {t('stillHaveQuestions')}
          </h2>
          <p className="text-[#ACC7C1] mb-6 max-w-2xl mx-auto">
            {t('cantFindAnswer')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:+1234567890"
              className="bg-white text-[#135052] px-6 py-3 rounded-lg hover:bg-gray-100 transition-colors font-semibold inline-flex items-center justify-center space-x-2"
            >
              <Phone className="w-5 h-5" />
              <span>{t('callUs')}</span>
            </a>
            <a
              href="https://wa.me/201044225388"
              className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-colors font-semibold inline-flex items-center justify-center space-x-2"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{t('whatsapp')}</span>
            </a>
            <a
              href="mailto:info@doconway.com"
              className="bg-[#9B2F38] text-white px-6 py-3 rounded-lg hover:bg-[#9B2F38]/90 transition-colors font-semibold inline-flex items-center justify-center space-x-2"
            >
              <Mail className="w-5 h-5" />
              <span>{t('emailUs')}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
