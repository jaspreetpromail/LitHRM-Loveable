import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IEditValue, IValue } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface EditCategoriesProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const EditCategories: React.FC<EditCategoriesProps> = ({ dialogKey,fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const EditCategories = async () => {
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Edit Projects</h2>
        </DialogHeader>
            <div className="space-y-4">
              <div className="w-full border border-gray-400 rounded-md">
                <input name="editCategory" type="text" placeholder="Edit Category" className='py-2 px-3 w-full' />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton onClick={EditCategories} className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditCategories;
