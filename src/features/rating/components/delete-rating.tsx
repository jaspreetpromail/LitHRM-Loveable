import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';

interface DeleteRatingProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteRating: React.FC<DeleteRatingProps> = ({ dialogKey, refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteRating = async () => {
    if (!hasPermission('assignedRatings', 'delete')) {
      return;
    }
    setLoading(true);
    await remove('assignedRatings', data);
    setLoading(false);
    onDialogChange(dialogKey, false);
    if (refetch) refetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[450px] max-w-[340px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Rating</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Rating ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteRating}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteRating;
