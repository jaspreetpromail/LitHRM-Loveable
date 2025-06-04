
import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface DeleteLeaveTypeProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteLeaveType: React.FC<DeleteLeaveTypeProps> = ({ dialogKey,refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
    const [isLoading, setLoading] = useState(false);
    
  const DeleteRating = async () => {
    setLoading(true)
    await remove('leaveTypes', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
   if(refetch) refetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Leave Type</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Leave Type ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteRating}>Yes</LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteLeaveType;
