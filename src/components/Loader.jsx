import React from 'react';
import { useTranslation } from 'react-i18next';

const Loader = ({ label }) => {
  const { t } = useTranslation();
  const defaultLabel = t('loading');

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center">
      <div className="loader" />
      {(label || defaultLabel) && (
        <p className="mt-4 text-gray-600 text-sm">{label || defaultLabel}</p>
      )}
    </div>
  );
};

export default Loader;


