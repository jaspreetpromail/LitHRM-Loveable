import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeleteCategoriesProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteCategories: React.FC<DeleteCategoriesProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const deletecategories = async () => {
    await remove('policyCategories', data);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };


  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Category</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Category ?</DialogDescription>
          <Button onClick={deletecategories}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteCategories;
