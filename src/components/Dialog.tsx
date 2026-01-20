import React, { useState, useEffect } from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'info' | 'success' | 'error' | 'warning' | 'confirm' | 'prompt';
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  promptValue?: string;
  onPromptChange?: (value: string) => void;
  promptPlaceholder?: string;
}

export function Dialog({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  onConfirm,
  onCancel,
  confirmText = 'OK',
  cancelText = 'Cancel',
  promptValue = '',
  onPromptChange,
  promptPlaceholder = ''
}: DialogProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-12 h-12 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-12 h-12 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="w-12 h-12 text-yellow-500" />;
      case 'confirm':
        return <AlertTriangle className="w-12 h-12 text-blue-500" />;
      default:
        return <Info className="w-12 h-12 text-blue-500" />;
    }
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      if (type === 'confirm' || type === 'prompt') {
        handleCancel();
      } else {
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 pb-4">
          <div className="flex items-center gap-4">
            {getIcon()}
            <h2 className="text-xl text-gray-900">{title}</h2>
          </div>
          {type !== 'confirm' && type !== 'prompt' && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <p className="text-gray-600 whitespace-pre-line">{message}</p>
          
          {type === 'prompt' && (
            <input
              type="text"
              value={promptValue}
              onChange={(e) => onPromptChange?.(e.target.value)}
              placeholder={promptPlaceholder}
              className="mt-4 w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          {(type === 'confirm' || type === 'prompt') && (
            <button
              onClick={handleCancel}
              className="px-6 py-2.5 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {cancelText}
            </button>
          )}
          <button
            onClick={handleConfirm}
            className={`px-6 py-2.5 text-white rounded-lg transition-colors ${
              type === 'error'
                ? 'bg-red-600 hover:bg-red-700'
                : type === 'success'
                ? 'bg-green-600 hover:bg-green-700'
                : type === 'warning'
                ? 'bg-yellow-600 hover:bg-yellow-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

// Hook for using dialogs
export function useDialog() {
  const [dialogState, setDialogState] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info' as DialogProps['type'],
    onConfirm: undefined as (() => void) | undefined,
    onCancel: undefined as (() => void) | undefined,
    confirmText: 'OK',
    cancelText: 'Cancel',
    promptValue: '',
    promptPlaceholder: ''
  });

  const showDialog = (options: Partial<typeof dialogState>) => {
    setDialogState({
      ...dialogState,
      ...options,
      isOpen: true
    });
  };

  const closeDialog = () => {
    setDialogState({
      ...dialogState,
      isOpen: false
    });
  };

  const alert = (message: string, title: string = 'Alert', type: 'info' | 'success' | 'error' | 'warning' = 'info') => {
    return new Promise<void>((resolve) => {
      showDialog({
        title,
        message,
        type,
        onConfirm: () => resolve()
      });
    });
  };

  const confirm = (message: string, title: string = 'Confirm') => {
    return new Promise<boolean>((resolve) => {
      showDialog({
        title,
        message,
        type: 'confirm',
        confirmText: 'Yes',
        cancelText: 'No',
        onConfirm: () => resolve(true),
        onCancel: () => resolve(false)
      });
    });
  };

  const prompt = (message: string, title: string = 'Input Required', placeholder: string = '') => {
    return new Promise<string | null>((resolve) => {
      let inputValue = '';
      showDialog({
        title,
        message,
        type: 'prompt',
        promptValue: '',
        promptPlaceholder: placeholder,
        confirmText: 'Submit',
        cancelText: 'Cancel',
        onConfirm: () => resolve(inputValue),
        onCancel: () => resolve(null)
      });
      
      // Update input value handler
      const originalOnPromptChange = dialogState.onCancel;
      setDialogState(prev => ({
        ...prev,
        promptValue: '',
        onPromptChange: (value: string) => {
          inputValue = value;
          setDialogState(current => ({ ...current, promptValue: value }));
        }
      }));
    });
  };

  const DialogComponent = () => (
    <Dialog
      {...dialogState}
      onClose={closeDialog}
      onPromptChange={(value) => {
        setDialogState(prev => ({ ...prev, promptValue: value }));
      }}
    />
  );

  return {
    alert,
    confirm,
    prompt,
    DialogComponent
  };
}
