import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface DeleteLeaveBalanceProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteLeaveBalance: React.FC<DeleteLeaveBalanceProps> = ({ dialogKey,refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);


  const DeleteRating = async () => {
    setLoading(true)
    await remove('leaveBalances', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
   if(refetch) refetch();
  };

  return (
    <CustomDialog dialogKey={dialogKey} title="Delete Leave Balance">
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Leave Balance ?</DialogDescription>
        <LoadingButton isLoading={isLoading} onClick={DeleteRating}>Yes</LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteLeaveBalance;
