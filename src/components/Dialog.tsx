import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'danger';
  confirmText?: string;
  onConfirm?: () => void;
  todoNote?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'info',
  confirmText = 'Understand',
  onConfirm,
}) => {
  const icons = {
    info: <Info className="w-6 h-6 text-indigo-600" />,
    success: <CheckCircle2 className="w-6 h-6 text-emerald-600" />,
    warning: <AlertCircle className="w-6 h-6 text-amber-600" />,
    danger: <AlertCircle className="w-6 h-6 text-red-600" />,
  };

  const handleConfirm = () => {
    if (onConfirm) onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="flex gap-4 items-start">
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 shrink-0">{icons[type]}</div>
        <div className="space-y-2">
          <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-slate-100">
        <Button variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button size="sm" variant={type === 'danger' ? 'danger' : 'primary'} onClick={handleConfirm}>
          {confirmText}
        </Button>
      </div>
    </Modal>
  );
};
