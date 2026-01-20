import React, { createContext, useContext, ReactNode } from 'react';
import { useDialog } from '../components/Dialog';

interface DialogContextType {
  alert: (message: string, title?: string, type?: 'info' | 'success' | 'error' | 'warning') => Promise<void>;
  confirm: (message: string, title?: string) => Promise<boolean>;
  prompt: (message: string, title?: string, placeholder?: string) => Promise<string | null>;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export function DialogProvider({ children }: { children: ReactNode }) {
  const dialog = useDialog();

  return (
    <DialogContext.Provider value={dialog}>
      {children}
      <dialog.DialogComponent />
    </DialogContext.Provider>
  );
}

export function useDialogContext() {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialogContext must be used within a DialogProvider');
  }
  return context;
}
