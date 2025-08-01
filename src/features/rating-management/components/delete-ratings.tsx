import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';
import LoadingButton from '@/components/common/loading-button';
import { useState } from 'react';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface DeleteRatingsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteRatings: React.FC<DeleteRatingsProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const deleteRatings = async () => {
    if (!hasPermission('departmentRatingFactors', 'delete')) {
      return;
    }
    setLoading(true);
    await remove('departmentRatingFactors', data);
    setLoading(false);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[460px] max-w-[340px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Ratings</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Ratings ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={deleteRatings}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteRatings;
