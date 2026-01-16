import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface ActivateUserPayload {
  status: 'active' | 'inactive';
}

interface DeleteEmployeeProps {
  dialogKey: string;
  fetch?: () => void;
}

const DeleteActivateDeactivate: React.FC<DeleteEmployeeProps> = ({ dialogKey, fetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const isinactive = data?.status === 'inactive';
  const action = isinactive ? 'activate' : 'inactive';

  const titleText = isinactive ? 'Activate User' : 'Inactive User';
  const confirmText = isinactive
    ? 'Are you sure you want to activate this employee?'
    : 'Are you sure you want to deactivate this employee?';

  const handleStatusToggle = async () => {
    if (!hasPermission('users', 'activateUser')) return;

    try {
      setLoading(true);
      await update<ActivateUserPayload, ActivateUserPayload>('users', `${data?.id}/activateUser`, {
        status: isinactive ? 'active' : 'inactive',
      });
      toast.success(`User ${isinactive ? 'activated' : 'inactive'} successfully`);
      onDialogChange(dialogKey, false);
      fetch?.();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(val) => onDialogChange(dialogKey, val)}>
      <DialogContent className="md:max-w-[471px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>{titleText}</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>{confirmText}</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={handleStatusToggle}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteActivateDeactivate;
