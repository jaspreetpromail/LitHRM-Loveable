import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove, removeBulk } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteSalaryProps {
  dialogKey: string;
  fetchAgain: () => void;
  clear:()=>void;
}

const BulkDeleteSalary: React.FC<DeleteSalaryProps> = ({ dialogKey, fetchAgain ,clear}) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);


  const deleteSalary = async () => {
    try {
      setLoading(true);
      const response = await removeBulk('salaries/bulk/delete', { ids: data.Ids });
      if (response) {
        onDialogChange(dialogKey, false);
        clear()
        if (fetchAgain) fetchAgain();  
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[440px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Salaries</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>
        
            Are you sure you want to delete the <b>selected salaries</b>? This action cannot be undone.
          </DialogDescription>
          <LoadingButton onClick={() => deleteSalary()} isLoading={isLoading}>
            Yes
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BulkDeleteSalary;
