import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { Plans } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEditPlanProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'plan is required'),
  employeeLength: z.number().gte(0, 'Employees is required'),
});

export type PlansDetailsInput = z.infer<typeof Schema>;

const AddEditPlan: React.FC<AddEditPlanProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const title = data ? 'Edit Plan' : 'Add Plan';

  const form = useForm<PlansDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      employeeLength: 0,
    },
  });

  const onSubmit: SubmitHandler<PlansDetailsInput> = async (values) => {
    try {
      setLoading(true);
      const response = await create<Plans, Plans>('plans', values);
      if (response) {
        form.reset();
        fetchAgain();
        onDialogChange(dialogKey, false);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

 useEffect(() => {
  form.reset({
    name: data?.name || '',
    employeeLength: data?.employeeLength || 0,
  });
}, [dialogs[dialogKey]]);


  return (
    <CustomDialog
      className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={title}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between gap-2" noValidate>
          <TextField name="name" label="Plan" placeholder="Enter plan" isMandatory control={form.control} type="text" />

          <TextField
            name="employeeLength"
            label="No. of Employees"
            placeholder="Number of employees"
            isMandatory
            control={form.control}
            type="number"
            maxLength={4}
          />

          <div className="flex justify-center mt-4">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditPlan;
