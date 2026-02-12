
import LoadingButton from '@/components/common/loading-button';
import CustomDialog from '@/components/common/dialog';
import { DialogDescription } from '@/components/ui/dialog';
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
    <CustomDialog dialogKey={dialogKey} title="Delete Leave Type">
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Leave Type ?</DialogDescription>
        <LoadingButton isLoading={isLoading} onClick={DeleteRating}>Yes</LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteLeaveType;
