import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';
import { useState } from 'react';
import LoadingButton from '@/components/common/loading-button';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface DeleteFactorProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteFactor: React.FC<DeleteFactorProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteFactor = async () => {
    if (!hasPermission('ratingFactors', 'delete')) {
      return;
    }
    setLoading(true);
    await remove('ratingFactors', data);
    setLoading(false);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[450px] max-w-[340px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Factor</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Factor ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteFactor}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteFactor;
