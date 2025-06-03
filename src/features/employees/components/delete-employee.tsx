import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface DeleteEmployeeProps {
  dialogKey: string;
  fetch?: () => void;
}

const DeleteEmployee: React.FC<DeleteEmployeeProps> = ({ dialogKey, fetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false)

  const DeleteEmployee = async () => {
    setLoading(true)
    await remove('profiles', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
    if (fetch) fetch();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[470px] max-w-[350px] rounded-md'>
      <DialogHeader>
          <DialogTitle>Delete Employee</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Employee ?</DialogDescription>
          <LoadingButton isLoading={isLoading} onClick={DeleteEmployee}>Yes</LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteEmployee;
