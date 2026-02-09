import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface CustomDialogProps {
  dialogKey: string;
  title?: string;
  className?: string;
  children: React.ReactNode;
  key?: string;
}

const CustomDialog: React.FC<CustomDialogProps> = ({ children, dialogKey, title, className, key }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const isOpen = Boolean(dialogs[dialogKey]);

  // Ensure dialog is closed when unmounted
  useEffect(() => {
    return () => {
      if (isOpen) {
        onDialogChange(dialogKey, false);
      }
    };
  }, [dialogKey, isOpen, onDialogChange]);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(value) => onDialogChange(dialogKey, value)}
      key={key}
      modal={false}
    >
      <DialogContent
        className={className}
        onInteractOutside={(event) => {
          // Allow closing by clicking outside
          onDialogChange(dialogKey, false);
          event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription hidden>{title}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default CustomDialog;
