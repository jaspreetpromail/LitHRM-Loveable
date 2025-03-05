import CustomDialog from '@/components/common/dialog';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddFactor, IRatingFactor } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddFactorProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
});

export type FactorDetailsInput = z.TypeOf<typeof Schema>;

const AddFactor: React.FC<AddFactorProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit: SubmitHandler<FactorDetailsInput> = async (values) => {
    console.log('object');
    await create<IAddFactor, IRatingFactor>('ratingFactors', values);
    onDialogChange(dialogKey, false);
    fetchAgain();
    form.reset();
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog dialogKey={dialogKey} title="Edit Factor" className="max-w-[500pxf]">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className=" w-full">
              <TextField name="name" control={form.control} type="text" placeholder="Factor" />
            </div>
          </div>
          <div className="flex justify-center ml-1 gap-3 mt-4">
            <Button type="submit" className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
              Save
            </Button>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddFactor;
