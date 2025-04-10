import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';

interface CancelLeaveProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const EmployeeCancelLeave: React.FC<CancelLeaveProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const cancelLeave = async () => {
    await remove('leaves', data);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[450px] max-w-[340px] rounded-md'>
        <DialogHeader>
          <DialogTitle>Cancel Leave</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Cancel Leave ?</DialogDescription>
          <Button onClick={cancelLeave}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeCancelLeave;
