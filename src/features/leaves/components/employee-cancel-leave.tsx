import LoadingButton from '@/components/common/loading-button';
import CustomDialog from '@/components/common/dialog';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface CancelLeaveProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const EmployeeCancelLeave: React.FC<CancelLeaveProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);

  const cancelLeave = async () => {
    try {
      setLoading(true);
      await remove('leaves', data);
      onDialogChange(dialogKey, false);
      fetchAgain();
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog
      dialogKey={dialogKey}
      title="Cancel Leave"
      className="md:max-w-[450px] max-w-[340px] rounded-md"
    >
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Cancel Leave ?</DialogDescription>
        <LoadingButton onClick={cancelLeave} isLoading={isLoading}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default EmployeeCancelLeave;
