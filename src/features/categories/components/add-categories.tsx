import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddDesignation, IDesignation } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Schema, z } from 'zod';

interface AddCategoriesProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const AddCategories: React.FC<AddCategoriesProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const addCategories = async () => {
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Category</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="w-full border border-gray-400 rounded-md mt-4">
            <input name="addCategory" type="text" placeholder="Add Category" className="py-2 px-3 w-full" />
          </div>
        </div>
        <div className=" flex justify-center ml-1 gap-3 mt-4">
          <LoadingButton
            onClick={addCategories}
            className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
          >
            Save
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddCategories;
