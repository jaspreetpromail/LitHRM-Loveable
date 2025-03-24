
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeleteLeaveTypeProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteLeaveType: React.FC<DeleteLeaveTypeProps> = ({ dialogKey,refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const DeleteRating = async () => {
    await remove('leaveTypes', data);
    onDialogChange(dialogKey, false);
   if(refetch) refetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Leave Type</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Leave Type ?</DialogDescription>
          <Button onClick={DeleteRating}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteLeaveType;
