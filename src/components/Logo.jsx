import React from 'react';
import logoImage from '../assets/asset-4.png';

const Logo = ({ className = "w-16 h-16", showText = true, size = "default", darkMode = false }) => {
  const getSizeClasses = () => {
    switch (size) {
      case "small":
        return "w-12 h-12";
      case "large":
        return "w-20 h-20";
      default:
        return "w-16 h-16";
    }
  };

  const getTextSize = () => {
    switch (size) {
      case "small":
        return "text-sm";
      case "large":
        return "text-2xl";
      default:
        return "text-lg";
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {/* Logo Image */}
      <div className="bg-transparent">
        <img 
          src={logoImage} 
          alt="Clinitap Logo" 
          className={`${getSizeClasses()} object-contain`}
          style={{ 
            backgroundColor: 'transparent !important',
            border: 'none !important',
            outline: 'none !important',
            boxShadow: 'none !important',
            background: 'transparent !important',
            padding: '0 !important',
            margin: '0 !important',
            display: 'block'
          }}
        />
      </div>
      
      {/* Text */}
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold ${darkMode ? 'text-white' : 'text-[#135052]'} ${getTextSize()}`}>
            CLINITAP
          </span>
          <span className={`text-xs font-medium ${darkMode ? 'text-gray-300' : 'text-[#ACC7C1]'}`}>
            Tap. Book. Heal.
          </span>
        </div>
      )}
    </div>
  );
};

export default Logo;
