import React from 'react';
import { useTranslation } from 'react-i18next';

const ErrorBoundaryContent = ({ error, onReload }) => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-4">{t('somethingWentWrong')}</h1>
        <p className="text-gray-600 mb-4">{t('applicationEncounteredError')}</p>
        <button
          onClick={onReload}
          className="bg-[#135052] text-white px-4 py-2 rounded-lg hover:bg-[#135052]/90"
        >
          {t('reloadPage')}
        </button>
        <details className="mt-4 text-left">
          <summary className="cursor-pointer text-sm text-gray-500">{t('errorDetails')}</summary>
          <pre className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded overflow-auto">
            {error?.toString()}
          </pre>
        </details>
      </div>
    </div>
  );
};

export default ErrorBoundaryContent;
