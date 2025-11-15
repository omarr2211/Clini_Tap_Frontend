import React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * RTLWrapper component that provides RTL-aware layout utilities
 * for Arabic text and UI components
 */
export const RTLWrapper = ({ children, className = '', ...props }) => {
  const { isRTL } = useTranslation();
  
  return (
    <div 
      className={`${className} ${isRTL ? 'rtl' : 'ltr'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * RTL-aware spacing utility component
 */
export const RTLSpace = ({ children, className = '', ...props }) => {
  const { isRTL } = useTranslation();
  
  return (
    <div 
      className={`${className} ${isRTL ? 'space-x-reverse' : ''}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * RTL-aware flex direction utility component
 */
export const RTLFlex = ({ children, className = '', direction = 'row', ...props }) => {
  const { isRTL } = useTranslation();
  
  const flexDirection = isRTL && direction === 'row' ? 'flex-row-reverse' : `flex-${direction}`;
  
  return (
    <div 
      className={`${flexDirection} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * RTL-aware icon positioning utility component
 */
export const RTLIcon = ({ children, position = 'left', className = '', ...props }) => {
  const { isRTL } = useTranslation();
  
  const iconPosition = isRTL ? (position === 'left' ? 'right' : 'left') : position;
  const positionClass = `absolute ${iconPosition}-3 top-1/2 -translate-y-1/2`;
  
  return (
    <div 
      className={`${positionClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * RTL-aware input padding utility component
 */
export const RTLInput = ({ children, className = '', ...props }) => {
  const { isRTL } = useTranslation();
  
  const paddingClass = isRTL ? 'pr-9 pl-9' : 'pl-9 pr-9';
  
  return (
    <div 
      className={`${paddingClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * RTL-aware margin utility component
 */
export const RTLMargin = ({ children, className = '', side = 'left', size = '2', ...props }) => {
  const { isRTL } = useTranslation();
  
  const marginClass = isRTL 
    ? (side === 'left' ? `mr-${size}` : `ml-${size}`)
    : (side === 'left' ? `ml-${size}` : `mr-${size}`);
  
  return (
    <div 
      className={`${marginClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

/**
 * RTL-aware padding utility component
 */
export const RTLPadding = ({ children, className = '', side = 'left', size = '2', ...props }) => {
  const { isRTL } = useTranslation();
  
  const paddingClass = isRTL 
    ? (side === 'left' ? `pr-${size}` : `pl-${size}`)
    : (side === 'left' ? `pl-${size}` : `pr-${size}`);
  
  return (
    <div 
      className={`${paddingClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default RTLWrapper;
