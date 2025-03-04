import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { get, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IEditFactor, IRatingFactor } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface EditFactorProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
  description: z.string(),
});

export type FactorDetailsInput = z.TypeOf<typeof Schema>;

const EditFactor: React.FC<EditFactorProps> = ({ dialogKey,fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: data?.name || '',
      description: data?.description || '',
    },
  });

  const onSubmit: SubmitHandler<FactorDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
      description: values.description,
    };

    await update<IEditFactor, IRatingFactor>('ratingFactors', data.id, payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  useEffect(() => {
    if (data) {
      form.setValue('name', data.name);
      form.setValue('description', data.description);
    }
  }, [data, form]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-[#36393c] mb-8">Edit Factor</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <TextField name="name" control={form.control} type="text" placeholder="Edit factor" />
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

export default EditFactor;
