import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';
import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import LoadingButton from '@/components/common/loading-button';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteEventProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteEvent: React.FC<DeleteEventProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);

  const deleteEvent = async () => {
    try {
      setLoading(true);
      const response = await remove('holidays', data?.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (fetchAgain) fetchAgain();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
    <DialogContent className='md:max-w-[440px] max-w-[350px] rounded-md'>
      <DialogHeader>
        <DialogTitle>Delete Event</DialogTitle>
      </DialogHeader>
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Event ?</DialogDescription>
        <LoadingButton isLoading={isLoading} onClick={deleteEvent}>Yes</LoadingButton>
      </div>
    </DialogContent>
  </Dialog>
  );
};

export default DeleteEvent;
