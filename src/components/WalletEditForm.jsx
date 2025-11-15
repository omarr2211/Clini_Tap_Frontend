import React, { useState } from 'react';
import { Plus, Minus, Save, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const WalletEditForm = ({ user, onUpdate, onCancel }) => {
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};
    
    if (!amount || amount === '0') {
      newErrors.amount = t('amountRequired');
    } else if (isNaN(amount)) {
      newErrors.amount = t('amountInvalid');
    }
    
    if (!description.trim()) {
      newErrors.description = t('descriptionRequired');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await onUpdate(user._id, parseFloat(amount), description);
      // Clear form on success
      setAmount('');
      setDescription('');
      setErrors({});
    } catch (error) {
      console.error('Error updating wallet:', error);
      // Show user-friendly error message
      setErrors({
        submit: error.response?.data?.message || error.message || t('failedToUpdateWallet')
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAmount = (quickAmount) => {
    setAmount(Math.abs(quickAmount).toString());
    setDescription(`Quick ${quickAmount > 0 ? 'credit' : 'debit'} adjustment`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Quick Amount Buttons */}
      <div>
        <label className="block text-lg font-semibold text-gray-800 mb-4">{t('quickActions')}</label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleQuickAmount(50)}
            className="flex items-center justify-center space-x-3 px-4 py-4 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-colors text-base font-medium border border-green-200"
          >
            <Plus className="w-5 h-5" />
            <span>+50 EGP</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickAmount(100)}
            className="flex items-center justify-center space-x-3 px-4 py-4 bg-green-100 text-green-700 rounded-xl hover:bg-green-200 transition-colors text-base font-medium border border-green-200"
          >
            <Plus className="w-5 h-5" />
            <span>+100 EGP</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickAmount(-50)}
            className="flex items-center justify-center space-x-3 px-4 py-4 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors text-base font-medium border border-red-200"
          >
            <Minus className="w-5 h-5" />
            <span>-50 EGP</span>
          </button>
          <button
            type="button"
            onClick={() => handleQuickAmount(-100)}
            className="flex items-center justify-center space-x-3 px-4 py-4 bg-red-100 text-red-700 rounded-xl hover:bg-red-200 transition-colors text-base font-medium border border-red-200"
          >
            <Minus className="w-5 h-5" />
            <span>-100 EGP</span>
          </button>
        </div>
      </div>

      {/* Amount Input */}
      <div>
        <label className="block text-lg font-semibold text-gray-800 mb-3">
          {t('amount')}
        </label>
        <div className="relative">
          <input
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`w-full px-5 py-4 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg ${
              errors.amount ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder={t('amountPlaceholder')}
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-4">
            <span className="text-gray-500 text-lg font-medium">EGP</span>
          </div>
        </div>
        {errors.amount && <p className="text-red-500 text-sm mt-2">{errors.amount}</p>}
        <p className="text-sm text-gray-600 mt-2">
          {t('amountInstructions')}
        </p>
      </div>

      {/* Description Input */}
      <div>
        <label className="block text-lg font-semibold text-gray-800 mb-3">
          {t('description')}
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="4"
          className={`w-full px-5 py-4 border-2 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base resize-none ${
            errors.description ? 'border-red-300' : 'border-gray-300'
          }`}
          placeholder={t('descriptionPlaceholder')}
        />
        {errors.description && <p className="text-red-500 text-sm mt-2">{errors.description}</p>}
      </div>

      {/* Preview */}
      {amount && !isNaN(amount) && (
        <div className="bg-gradient-to-r from-blue-50 to-green-50 p-6 rounded-xl border-2 border-blue-200">
          <p className="text-base font-medium text-gray-700 mb-2">{t('newBalanceAfterUpdate')}</p>
          <p className={`text-3xl font-bold ${
            (user.walletBalance + parseFloat(amount)) >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            EGP {(user.walletBalance + parseFloat(amount)).toFixed(2)}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {parseFloat(amount) > 0 ? t('credit') : t('debit')}: {Math.abs(parseFloat(amount)).toFixed(2)} EGP
          </p>
        </div>
      )}

      {/* Submit Error */}
      {errors.submit && (
        <div className="bg-red-50 border-2 border-red-200 p-4 rounded-xl">
          <p className="text-red-600 font-medium">{errors.submit}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end space-x-4 pt-8 border-t-2 border-gray-200">
        <button
          type="button"
          onClick={onCancel}
          className="px-8 py-4 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors flex items-center space-x-3 text-base font-medium"
        >
          <X className="w-5 h-5" />
          <span>{t('cancel')}</span>
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-8 py-4 bg-gradient-to-r from-blue-600 to-green-500 text-white rounded-xl hover:from-blue-700 hover:to-green-600 transition-all duration-200 flex items-center space-x-3 text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>{t('updating')}</span>
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              <span>{t('updateWallet')}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default WalletEditForm;
