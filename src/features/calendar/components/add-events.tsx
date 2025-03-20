import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';

interface LeaveBalanceProps {
  dialogKey: string;
}

const LeaveBalance: React.FC<LeaveBalanceProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const editLeaveBalance = () => {
    onDialogChange('editleaveBalance', true);
    onDialogChange(dialogKey,false)
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[320px]">
        <DialogHeader>
          <DialogTitle className="mb-4">Leave balance</DialogTitle>
        </DialogHeader>
       
      </DialogContent>
    </Dialog>
  );
};

export default LeaveBalance;
