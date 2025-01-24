import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface NotificationsListProps {
  dialogKey: string;
}

const NotificationsList: React.FC<NotificationsListProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const NotificationsList = async () => {
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <div className='flex justify-between gap-20'>
            <h2 className="text-sm font-semibold text-[#52575D]">Notifications</h2>
            <h3 className="text-sm font-semibold text-orange-500">Mark All As read</h3>
          </div>
        </DialogHeader>
        <div></div>
      </DialogContent>
    </Dialog>
  );
};

export default NotificationsList;
