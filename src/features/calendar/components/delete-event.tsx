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
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);

  const deleteEvent = async () => {
    try {
      setLoading(true);
      const response = await remove('holidays', data?.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (fetchAgain) fetchAgain();
      }
    } catch (error) {
      toast.error('Unable to delete event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog dialogKey={dialogKey} title="Delete Event">
      <div className="flex items-center gap-2">
        <Typography variant="small">Are you sure you really wanna Delete Event?</Typography>
        <LoadingButton isLoading={loading} onClick={() => deleteEvent()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteEvent;
