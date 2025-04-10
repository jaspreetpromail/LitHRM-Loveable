import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface DeleteProjectsProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const DeleteProjects: React.FC<DeleteProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const DeleteProjects = async () => {
    onDialogChange(dialogKey, false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[450px] max-w-[340px] rounded-md'>
      <DialogHeader>
          <DialogTitle>Delete Project</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Project ?</DialogDescription>
          <Button onClick={DeleteProjects}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteProjects;
