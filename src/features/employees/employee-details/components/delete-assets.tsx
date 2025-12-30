import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface UnassignedAssetsProps {
  dialogKey: string;
  refetch: () => void;
}

const UnassignedAssets: React.FC<UnassignedAssetsProps> = ({ dialogKey, refetch }) => {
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
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog dialogKey={dialogKey} title="Unassigned Assets" className="md:max-w-[410px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <Typography variant="table">Are you sure you want to unassign this Asset ?</Typography>
        <LoadingButton isLoading={loading} onClick={() => updateAssets()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default UnassignedAssets;
