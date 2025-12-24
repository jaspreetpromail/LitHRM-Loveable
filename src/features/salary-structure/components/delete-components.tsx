import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteComponentsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteComponents: React.FC<DeleteComponentsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const DeleteComponents = async () => {
    try {
       if (!hasPermission('salaryStructureTypes', 'deleteComponent')) {
        return;
      }
      setLoading(true);
      const response = await remove('salaryStructureTypes/delete', data?.salaryStructureId + '/' + data?.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (fetchAgain) fetchAgain();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[520px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Components</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Components ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={() => DeleteComponents()}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteComponents;
