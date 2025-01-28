import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create, remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddDepartment, IDepartment, IFactor } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

interface AddFactorProps {
  dialogKey: string;
}

const Schema = z.object({
  name: z.string(),
});

export type FactorDetailsInput = z.TypeOf<typeof Schema>;

const AddFactor: React.FC<AddFactorProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();


  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit: SubmitHandler<FactorDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
    };

    await create<IFactor, IFactor>('factors', payload);
    onDialogChange('addFactor', false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent  className='max-w-[500px]'>
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Add Factor</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div>
                <TextField 
                name="name" 
                control={form.control} 
                type="text" 
                placeholder="add Fctor" 
                />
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

export default AddFactor;
