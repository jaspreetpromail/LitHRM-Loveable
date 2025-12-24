import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteExpensesProps {
  dialogKey: string;
  refetch: () => void;
}

const DeleteExpenses: React.FC<DeleteExpensesProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const deleteExpensesCode = async () => {
    try {
      if (!hasPermission('expenses', 'delete')) {
        return;
      }
      setLoading(true);
      const response = await remove('expenses', data?.id);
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
    <CustomDialog dialogKey={dialogKey} title="Delete expenses" className="md:max-w-[420px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <Typography variant="table">Are you sure you really wanna Delete Expenses ?</Typography>
        <LoadingButton isLoading={loading} onClick={() => deleteExpensesCode()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteExpenses;
