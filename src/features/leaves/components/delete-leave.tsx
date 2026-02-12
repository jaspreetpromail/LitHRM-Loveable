import LoadingButton from '@/components/common/loading-button';
import CustomDialog from '@/components/common/dialog';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface DeleteLeaveProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteLeave: React.FC<DeleteLeaveProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false)

  const deleteLeave = async () => {
    setLoading(true)
    await remove('leaves', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <CustomDialog
      dialogKey={dialogKey}
      title="Delete Leave"
      className="md:max-w-[450px] max-w-[350px] rounded-md"
    >
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Leave ?</DialogDescription>
        <LoadingButton onClick={deleteLeave} isLoading={isLoading}>Yes</LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteLeave;
