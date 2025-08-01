import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteEmployeeProps {
  dialogKey: string;
  fetch?: () => void; 
}

const DeleteEmployee: React.FC<DeleteEmployeeProps> = ({ dialogKey, fetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false)

const DeleteEmployee = async () => {
  setLoading(true);

  try {
    if (data?.status !== 'active') {
      toast.error('Only active users can be deleted');
      return;
    }
    await update('users', `${data?.id}/activateUser`, { status: 'deleted' });
    toast.success('User deleted successfully');
    onDialogChange('deleteUser', false); 
    if (fetch) fetch(); 
  } catch (err) {
    toast.error('Failed to delete user');
    console.error(err);
  } finally {
    setLoading(false);
  }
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
