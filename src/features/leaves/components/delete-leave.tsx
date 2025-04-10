import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';

interface DeleteLeaveProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteLeave: React.FC<DeleteLeaveProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const deleteLeave = async () => {
    await remove('leaves', data);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[450px] max-w-[350px] rounded-md'>
      <DialogHeader>
          <DialogTitle>Delete Leave</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Leave ?</DialogDescription>
          <Button onClick={deleteLeave}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteLeave;
