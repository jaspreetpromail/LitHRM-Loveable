import CustomDialog from '@/components/common/dialog';
import { Button } from '@/components/ui/button';
import { DialogDescription } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';

interface DeleteCategoryProps {
  dialogKey: string;
  fetchAgain: () => void; 
}

const DeleteCategory: React.FC<DeleteCategoryProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore(); 

  const deleteCategory = async () => {
    await remove('policyCategories', data);
    onDialogChange(dialogKey, false);
    fetchAgain(); 
  };
  

  return (
    <CustomDialog className="max-w-[500px]" dialogKey={dialogKey} title="Delete Category">
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Category ?</DialogDescription>
          <Button onClick={deleteCategory}>Yes</Button>
        </div>
      </CustomDialog>
  );
};

export default DeleteCategory;
