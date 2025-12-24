import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteFactorProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteProjects: React.FC<DeleteFactorProps> = ({ dialogKey,fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
   const { hasPermission } = useUserPermissionsStore();
  const [isLoading, setLoading] = useState(false);

  const DeleteProjects = async () => {
    try {
       if (!hasPermission('projects', 'delete')) {
        return;
      }
      setLoading(true);
      const response = await remove('projects', data?.id); 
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
      <DialogContent className='md:max-w-[450px] max-w-[340px] rounded-md'>
      <DialogHeader>
          <DialogTitle>Delete Project</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Project ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteProjects}>Yes</LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProjects;
