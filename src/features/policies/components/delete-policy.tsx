import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeletePolicyProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeletePolicy: React.FC<DeletePolicyProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const deletePolicy = async () => {
    await remove('policies', data);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Policy</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Policy ?</DialogDescription>
          <Button onClick={deletePolicy}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeletePolicy;
