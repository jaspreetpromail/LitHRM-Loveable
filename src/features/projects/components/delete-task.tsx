import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';

interface DeleteTaskProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const DeleteTask: React.FC<DeleteTaskProps> = ({ dialogKey, fetchAgain }) => {
 const { dialogs, onDialogChange, data } = useDialogStore();
 
   const [loading, setLoading] = useState(false);
 
   const DeleteProjecttTask = async () => {
     try {
       setLoading(true);
       const response = await remove('projectTasks', data?.id);
       if (response) {
         onDialogChange(dialogKey, false);
         if (fetchAgain) fetchAgain();
       }
     } catch (error) {
       console.error('Unable to delete project task', error);
     } finally {
       setLoading(false);
     }
   };
 
  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className='md:max-w-[440px] max-w-[350px] rounded-md'>
        <DialogHeader>
          <DialogTitle>Delete Task</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Task ?</DialogDescription>
          <Button onClick={DeleteProjecttTask}>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteTask;
