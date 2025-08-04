import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';
import { useState } from 'react';
import LoadingButton from '@/components/common/loading-button';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface DeleteValueProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteValue: React.FC<DeleteValueProps> = ({ dialogKey,fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
    const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteValue = async () => {
     if (!hasPermission('ratingValues', 'delete')) {
        return;
      }
    setLoading(true)
    await remove('ratingValues', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[440px] max-w-[340px] rounded-md'>
        <DialogHeader>
          <DialogTitle>Delete value</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Value ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteValue}>Yes</LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteValue;
