import LoadingButton from '@/components/common/loading-button';
import CustomDialog from '@/components/common/dialog';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface DeleteSalaryProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteSalary: React.FC<DeleteSalaryProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);

  const deleteSalary = async () => {
    try {
      setLoading(true);
      const response = await remove('salaries', data?.id);
      if (response) {
        onDialogChange(dialogKey, false);
        if (fetchAgain) fetchAgain();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog
      dialogKey={dialogKey}
      title="Delete Salary"
      className="md:max-w-[440px] max-w-[350px] rounded-md"
    >
      <div className="flex items-center gap-2">
        <DialogDescription>Are you sure you really wanna Delete Salary?</DialogDescription>
        <LoadingButton onClick={() => deleteSalary()} isLoading={isLoading}>
          Yes
        </LoadingButton>
      </div>
    </CustomDialog>
  );
};

export default DeleteSalary;
