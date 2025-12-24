import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteWorkShiftProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteWorkShift: React.FC<DeleteWorkShiftProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const [loading, setLoading] = useState(false);

  const deleteWorkShift = async () => {
    try {
      setLoading(true);
      const response = await remove('workWeekAndShifts', data?.id);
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
    <DialogContent className='md:max-w-[470px] max-w-[350px] rounded-md'>
    <DialogHeader>
          <DialogTitle>Delete Work Shift</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Work Shift ?</DialogDescription>
          <LoadingButton onClick={() => deleteWorkShift()} isLoading={loading}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteWorkShift;
