import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeleteDesignationProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteDesignation: React.FC<DeleteDesignationProps> = ({ dialogKey,fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const DeleteDesignation = async () => {
    await remove('designations', data);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
    <DialogContent className='md:max-w-[490px] max-w-[350px] rounded-md'>
    <DialogHeader>
          <DialogTitle>Delete designation</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete designation ?</DialogDescription>
          <Button onClick={DeleteDesignation}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteDesignation;
