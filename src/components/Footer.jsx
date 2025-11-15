



import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, 
  Mail, MapPin, Clock, Facebook, Instagram, MessageCircle } from '../utils/icons';
import Logo from './Logo';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 py-12">
          {/* Company Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Logo size="large" showText={true} darkMode={true} />
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              {t('companyDescription')}
            </p>
            <div className="flex space-x-4">
              <a href="https://www.facebook.com/share/1BUm7vLqgf/?mibextid=wwXIfr" className="text-gray-300 hover:text-blue-400 transition-colors" target="_blank" rel="noopener noreferrer">
                <Facebook className="w-6 h-6" />
              </a>
              <a href="https://www.instagram.com/clinitap.eg?igsh=MXFqNDdrdHBqMmg0MQ==" className="text-gray-300 hover:text-pink-400 transition-colors" target="_blank" rel="noopener noreferrer">
                <Instagram className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{t('quickLinks')}</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-300 hover:text-white transition-colors text-sm">{t('home')}</Link></li>
              <li><Link to="/services" className="text-gray-300 hover:text-white transition-colors text-sm">{t('services')}</Link></li>
              <li><Link to="/about" className="text-gray-300 hover:text-white transition-colors text-sm">{t('aboutUs')}</Link></li>
              <li><Link to="/faq" className="text-gray-300 hover:text-white transition-colors text-sm">{t('faq')}</Link></li>
            </ul>
          </div>


          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{t('contactInfo')}</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-sm font-medium">{t('emergency')}</p>
                  <a href="tel:+201044225388" className="text-gray-300 hover:text-white transition-colors text-sm">+201044225388</a>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-sm font-medium">{t('email')}</p>
                  <a href="mailto:alifathystroke@gmail.com" className="text-gray-300 hover:text-white transition-colors text-sm">alifathystroke@gmail.com</a>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-sm font-medium">{t('serviceArea')}</p>
                  <p className="text-gray-300 text-sm">{t('elRehabCity')}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Clock className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-sm font-medium">{t('available')}</p>
                  <p className="text-gray-300 text-sm">{t('emergency24_7')}</p>
                </div>
              </div>
            </div>
            <div className="mt-4">
              <a
                href="https://wa.me/201044225388"
                className="inline-flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('whatsapp')}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">{t('allRightsReserved')}</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors text-sm">{t('privacyPolicy')}</Link>
              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors text-sm">{t('termsOfService')}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
