import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeleteEmployeeProps {
  dialogKey: string;
}

const DeleteEmployee: React.FC<DeleteEmployeeProps> = ({ dialogKey }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const DeleteEmployee = async () => {  
    await remove('departments', data);
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Department</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Department ?</DialogDescription>
          <Button onClick={DeleteEmployee}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteEmployee;
