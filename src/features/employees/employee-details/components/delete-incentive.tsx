import CustomDialog from '@/components/common/dialog';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface DeleteIncentiveProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteIncentive: React.FC<DeleteIncentiveProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  
  return (
    <CustomDialog dialogKey={dialogKey} title="Delete Incentive" className='md:max-w-[470px] max-w-[350px] rounded-md'>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Incentive ?</DialogDescription>
          <Button>Yes</Button>
        </div>
      </CustomDialog>
  );
};

export default DeleteIncentive;
