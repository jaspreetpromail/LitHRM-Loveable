import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { ICategories, IEditCategories } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface EditCategoriesProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const Schema = z.object({
  name: z.string(),
});

export type CategoriesDetailsInput = z.TypeOf<typeof Schema>;

const EditCategories: React.FC<EditCategoriesProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit: SubmitHandler<CategoriesDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
    };

    const id = data.id;

    await update<IEditCategories, ICategories>('policyCategories', id, payload);
    onDialogChange('editCategories', false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  useEffect(() => {
    if (data) {
      form.setValue('name', data.name);
    }
  }, [data]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Edit Category</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <TextField name="name" control={form.control} type="text" placeholder="Edit category" />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditCategories;
