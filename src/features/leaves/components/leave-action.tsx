import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { create, remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { ILeave } from '@/types/leaves';
import { useEffect } from 'react';

interface LeaveActionProps {
  dialogKey: string;
  fetchAgain: () => void;
}
interface ILeaveStatus {
  leaveId: string;
}

const LeaveAction: React.FC<LeaveActionProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange ,data} = useDialogStore();

  const handleLeaveAction = async () => {
    await create<ILeaveStatus, ILeave>('leaves', {leaveId: data?.leaveId} , data?.path);
    onDialogChange(dialogKey,false)
    fetchAgain();
  };

 

  useEffect(() => {
    fetchAgain();
  }, []);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className='capitalize'>{data?.path} Leave</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna {data?.path} Leave ?</DialogDescription>
          <Button onClick={handleLeaveAction}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LeaveAction;
