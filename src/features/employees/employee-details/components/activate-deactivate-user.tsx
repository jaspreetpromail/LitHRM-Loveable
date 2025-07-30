import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteEmployeeProps {
  dialogKey: string;
  fetch?: () => void;
}

const DeleteActivateDeactivate: React.FC<DeleteEmployeeProps> = ({ dialogKey, fetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const isDeleted = data?.status === 'deleted';
  const action = isDeleted ? 'activate' : 'deactivate';
  const titleText = isDeleted ? 'Activate User' : 'Deactivate User';
  const confirmText = isDeleted
    ? 'Are you sure you want to activate this employee?'
    : 'Are you sure you want to deactivate this employee?';

  const handleStatusToggle = async () => {
    try {
      if (!hasPermission('users', 'activateUser')) {
        return;
      }
      setLoading(true);

      if (!isDeleted) {
        await remove('profiles', data?.id);
        toast.success('User deactivated');
      } else {
        await update<any, any>('users', `${data?.id}/activateUser`, {
          status: 'active',
        });
        toast.success('User activated successfully');
      }

      onDialogChange(dialogKey, false);
      if (fetch) fetch();
    } catch (error) {
      toast.error(`Failed to ${action} user`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(val) => onDialogChange(dialogKey, val)}>
      <DialogContent className="md:max-w-[500px] max-w-[350px] rounded-md">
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
