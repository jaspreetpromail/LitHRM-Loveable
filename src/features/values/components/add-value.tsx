import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddValue, IValue } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddValueProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  ratingName: z.string().min(1, 'Rating name is required'),
  ratingValue: z.preprocess((val) => Number(val), z.number()),
});

export type ValueDetailsInput = z.TypeOf<typeof Schema>;

const AddValue: React.FC<AddValueProps> = ({ dialogKey,fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      ratingName: '',
      ratingValue: 0,
    },
  });

  const onSubmit: SubmitHandler<ValueDetailsInput> = async (values) => {
    const payload = {
      ratingName: values.ratingName,
      ratingValue: values.ratingValue,
    };

    await create<IAddValue, IValue>('ratingValues', payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Value</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className="flex gap-4 w-full">
                <TextField name="ratingName" control={form.control} type="text" placeholder="select name" />
                <TextField name="ratingValue" control={form.control} type="number" placeholder="select value" />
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

export default AddValue;
