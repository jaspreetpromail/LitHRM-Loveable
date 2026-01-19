import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';

interface DeleteTemplateProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteTemplate: React.FC<DeleteTemplateProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
    const [isLoading, setLoading] = useState(false);
    const { hasPermission } = useUserPermissionsStore();

  const deleteTemplate = async () => {
     if (!hasPermission('templates', 'delete')) {
        return;
      }
    setLoading(true)
    await remove('templates', data.id);
    setLoading(false)
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[470px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Template</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Template ?</DialogDescription>
          <LoadingButton onClick={deleteTemplate}isLoading={isLoading}>Yes</LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteTemplate;
