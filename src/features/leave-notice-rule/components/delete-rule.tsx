import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteRuleProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteRule: React.FC<DeleteRuleProps> = ({ dialogKey, fetchAgain }) => {
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const deleteLaveRules = async () => {
    try {
       if (!hasPermission('leaveTypes', 'delete')) {
        return;
      }
      setLoading(true);
      const response = await remove('leaveRules', data?.id);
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
    <CustomDialog dialogKey={dialogKey} title="Delete Rule">
      <div className="flex items-center gap-2">
        <Typography variant="small">Are you sure you really wanna Delete Rule?</Typography>
        <LoadingButton isLoading={loading} onClick={() => deleteLaveRules()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteRule;
