import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';

interface DeleteApplicationsProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteApplications: React.FC<DeleteApplicationsProps> = ({ dialogKey, refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteApplications = async () => {
    if (!hasPermission('applications', 'delete')) {
      return;
    }
    setLoading(true);
    await remove('applications', data);
    setLoading(false);
    onDialogChange(dialogKey, false);
    if (refetch) refetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Application</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Application ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteApplications}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteApplications;
