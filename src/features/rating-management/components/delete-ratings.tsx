import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';
import { remove } from '@/http/generic-api';

interface DeleteRatingsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteRatings: React.FC<DeleteRatingsProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const deleteRatings = async () => {
    await remove('departmentRatingFactors', data);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[460px] max-w-[340px] rounded-md'>
        <DialogHeader>
          <DialogTitle>Delete Ratings</DialogTitle>
        </DialogHeader>    
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Ratings ?</DialogDescription>
          <Button onClick={deleteRatings}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteRatings;
