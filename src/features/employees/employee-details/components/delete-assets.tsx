import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { remove, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteAssetsProps {
  dialogKey: string;
  refetch: () => void;
}

const DeleteAssets: React.FC<DeleteAssetsProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);

  const updateAssets = async () => {
    if (!data?.id) return;
    try {
      setLoading(true);
      const response = await update('assetDetails', `${data.id}/remove`, { employeeId:data.employeeId });
      if (response) {
        onDialogChange(dialogKey, false);
        refetch?.();
        toast.success('Asset removed successfully');
      }
    } catch (error) {
      toast.error('Unable to remove asset');
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog dialogKey={dialogKey} title="Delete Assets" className="md:max-w-[400px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <Typography variant="table">Are you sure you really wanna Delete Assets ?</Typography>
        <LoadingButton isLoading={loading} onClick={() => updateAssets()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteAssets;
