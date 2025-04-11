import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface DeleteTaskProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const DeleteTask: React.FC<DeleteTaskProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const deleteTask = async () => {
    onDialogChange(dialogKey, false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[440px] max-w-[350px] rounded-md'>
        <DialogHeader>
          <DialogTitle>Delete Task</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Task ?</DialogDescription>
          <Button onClick={deleteTask}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteTask;
