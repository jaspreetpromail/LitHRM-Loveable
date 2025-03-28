import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface DeleteWorkShiftProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteWorkShift: React.FC<DeleteWorkShiftProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

//   const deleteDepartment = async () => {
//     await remove('departments', data);
//     onDialogChange(dialogKey, false);
//     fetchAgain();
//   };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Work Shift</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Work Shift ?</DialogDescription>
          <Button>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteWorkShift;
