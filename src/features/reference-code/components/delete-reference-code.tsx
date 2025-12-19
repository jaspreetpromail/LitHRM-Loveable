import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteReferenceProps {
  dialogKey: string;
  refetch: () => void;
}

const DeleteReferenceCode: React.FC<DeleteReferenceProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const deleteReferenceCode = async () => {
    try {
      if (!hasPermission('referenceCodes', 'delete')) {
        return;
      }
      setLoading(true);
      const response = await remove('referenceCodes', data?.id);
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
    <CustomDialog dialogKey={dialogKey} title="Delete Reference Code" className="md:max-w-[460px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <Typography variant="table">Are you sure you really wanna Delete Reference Code ?</Typography>
        <LoadingButton isLoading={loading} onClick={() => deleteReferenceCode()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteReferenceCode;
