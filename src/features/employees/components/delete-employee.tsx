import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteEmployeeProps {
  dialogKey: string;
  fetch?: () => void;
}


const DeleteEmployee: React.FC<DeleteEmployeeProps> = ({ dialogKey, fetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteEmployee = async () => {
    setLoading(true);

    try {
      if (!hasPermission('users', 'activateUser')) return;
      if (data?.status === 'active') {
        return;
      }
      await update('users', `${data?.id}/activateUser`, { status: 'inactive' });
      toast.success('User deleted successfully');
      onDialogChange(dialogKey, false);
      if (fetch) fetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[470px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Employee</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Employee ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteEmployee}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteEmployee;
