import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';

interface DeleteJobsProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteJobs: React.FC<DeleteJobsProps> = ({ dialogKey, refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteJobs = async () => {
    if (!hasPermission('jobs', 'delete')) {
      return;
    }
    setLoading(true);
    await remove('jobs', data);
    setLoading(false);
    onDialogChange(dialogKey, false);
    if (refetch) refetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Jobs</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Jobs ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteJobs}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteJobs;
