import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  type = 'warning' // 'warning', 'danger', 'info'
}) => {
  if (!isOpen) return null;

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          icon: 'text-red-500',
          iconBg: 'bg-red-100',
          confirmButton: 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] hover:from-[#0f3d42] hover:to-[#9bb3ad] text-white',
          border: 'border-red-200'
        };
      case 'info':
        return {
          icon: 'text-[#135052]',
          iconBg: 'bg-[#ACC7C1]/20',
          confirmButton: 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] hover:from-[#0f3d42] hover:to-[#9bb3ad] text-white',
          border: 'border-[#ACC7C1]'
        };
      default: // warning
        return {
          icon: 'text-[#135052]',
          iconBg: 'bg-[#ACC7C1]/20',
          confirmButton: 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] hover:from-[#0f3d42] hover:to-[#9bb3ad] text-white',
          border: 'border-[#ACC7C1]'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${styles.iconBg}`}>
              <AlertTriangle className={`w-5 h-5 ${styles.icon}`} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Message */}
        <div className="mb-6">
          <p className="text-gray-600">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-4 py-2 rounded-lg transition-colors font-medium ${styles.confirmButton}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
