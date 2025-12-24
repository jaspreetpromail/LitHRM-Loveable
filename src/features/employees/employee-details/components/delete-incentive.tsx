import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteIncentiveProps {
  dialogKey: string;
  refetch: () => void;
}

const DeleteIncentive: React.FC<DeleteIncentiveProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const [loading, setLoading] = useState(false);

  const deleteIncentive = async () => {
    try {
      setLoading(true);
      const response = await remove('incentives', data?.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (refetch) refetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };
  return (
    <CustomDialog dialogKey={dialogKey} title="Delete Incentive" className="md:max-w-[470px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Incentive ?</DialogDescription>
        <LoadingButton onClick={() => deleteIncentive()} isLoading={loading}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteIncentive;
