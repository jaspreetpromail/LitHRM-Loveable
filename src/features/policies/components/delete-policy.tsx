import CustomDialog from '@/components/common/dialog';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';

interface DeletePolicyProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeletePolicy: React.FC<DeletePolicyProps> = ({ dialogKey, fetchAgain }) => { 
  const { data, dialogs, onDialogChange } = useDialogStore();

  const deletePolicy = async () => {
    await remove('policies', data);
    onDialogChange(dialogKey, false); 
    fetchAgain(); 
  };

  return (
    <CustomDialog dialogKey={dialogKey} className='max-w-[450px]' title="Delete Policy">
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Policy ?</DialogDescription>
          <Button onClick={deletePolicy}>Yes</Button>
        </div>
      </CustomDialog>
  );
};

export default DeletePolicy;
