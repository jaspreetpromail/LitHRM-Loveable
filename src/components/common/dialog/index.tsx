import React from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface CustomDialogProps {
  dialogKey: string;
  title?: string;
  className?: string;
  children: React.ReactNode;
}

const CustomDialog: React.FC<CustomDialogProps> = ({ children, dialogKey, title, className }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)} modal={false}>
      <DialogContent className={className} onInteractOutside={(event) => event.preventDefault()}>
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
