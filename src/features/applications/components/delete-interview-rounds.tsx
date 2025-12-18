import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';

interface DeleteRoundsProps {
  dialogKey: string;
  refetch: () => void;
}

const DeleteRounds: React.FC<DeleteRoundsProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const { hasPermission } = useUserPermissionsStore();

  const deleteRounds = async () => {
    try {
      if (!hasPermission('applications', 'deleteInterviewRound')) {
        return;
      }
      setLoading(true);
      const applicationId = id as string;
      const response = await remove(`applications/${applicationId}`, data?.id);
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
    <CustomDialog dialogKey={dialogKey} title="Delete Rounds" className="md:max-w-[400px] max-w-[350px] rounded-md">
      <div className="flex items-center gap-2">
        <Typography variant="table">Are you sure you really wanna Delete Rounds ?</Typography>
        <LoadingButton isLoading={loading} onClick={() => deleteRounds()}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteRounds;
