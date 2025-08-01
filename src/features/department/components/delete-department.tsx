import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';
import { useState } from 'react';
import LoadingButton from '@/components/common/loading-button';
import { useUserPermissionsStore } from '@/stores/user-permissions';

interface DeleteDepartmentProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteDepartment: React.FC<DeleteDepartmentProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const deleteDepartment = async () => {
    if (!hasPermission('departments', 'delete')) {
      return;
    }
    setLoading(true);
    await remove('departments', data);
    setLoading(false);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[490px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Department</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Department ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={deleteDepartment}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteDepartment;
