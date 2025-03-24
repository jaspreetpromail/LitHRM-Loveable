
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeleteLeaveBalanceProps {
  dialogKey: string;
  refetch?: () => void;
}

const DeleteLeaveBalance: React.FC<DeleteLeaveBalanceProps> = ({ dialogKey,refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const DeleteRating = async () => {
    await remove('leaveBalances', data);
    onDialogChange(dialogKey, false);
   if(refetch) refetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Leave Balence</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Leave Balance ?</DialogDescription>
          <Button onClick={DeleteRating}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteLeaveBalance;
