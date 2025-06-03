import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useRouteNavigator } from '@/hooks';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface DeletePermissionProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeletePermission: React.FC<DeletePermissionProps> = ({ dialogKey, refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);

  const DeletePermission = async () => {
    setLoading(true)
    await remove('roles', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
   if(refetch) refetch();
  };


  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Permission</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Permission ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeletePermission}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeletePermission;
