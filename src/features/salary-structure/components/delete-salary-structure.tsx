import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';

interface DeleteSalaryStructureProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteSalaryStructure: React.FC<DeleteSalaryStructureProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

  const deleteSalaryStructure = async () => {
    // await remove('attendances', data);
    // onDialogChange(dialogKey, false);
    // fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[520px] max-w-[350px] rounded-md'>
      <DialogHeader>
          <DialogTitle>Delete Attendance</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Salary Structure ?</DialogDescription>
          <Button onClick={deleteSalaryStructure}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteSalaryStructure;
