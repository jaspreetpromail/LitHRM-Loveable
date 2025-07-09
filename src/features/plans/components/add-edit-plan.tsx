import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { Plans } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
interface AddEditPlanProps {
  dialogKey: string;
  fetchAgain: () => void;
}
const Schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Plan is required'),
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
  const payload: Plans = {
    name: values.name || '',
    employeeLength: values.employeeLength || 0,
  };
  try {
    setLoading(true);
    if (data?.id) {
      const response = await update<Plans, Plans>('plans', data.id, payload);
      if (response) {
        toast.success('Plan updated successfully');
      }
    } else {
      const response = await create<Plans, Plans>('plans', payload);
      if (response) {
        toast.success('Plan created successfully');
      }
    }
    form.reset();
    fetchAgain();
    onDialogChange(dialogKey, false);
  } catch (error) {
    console.error(error);
    toast.error('Unable to save Plan');
  } finally {
    setLoading(false);
  }
};
   const fillForm = (data: any) => {
    form.reset({
      name: data.name ?? '',
      employeeLength: data.employeeLength ?? 0,
    });
  };
  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);
  
   useEffect(() => {
    return () => {
      form.reset(), fillForm({});
    };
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



//  const membersOptions = [
//     { label: 'Jashan', value: 'jashan' },
//     { label: 'Balwinder', value: 'balwinder' },
//     { label: 'Mohit', value: 'mohit' },
//     { label: 'Hardeep', value: 'hardeep' },
//     { label: 'Sakshi', value: 'sakshi' },
//     { label: 'Rajat', value: 'rajat' },
//     { label: 'Karan', value: 'karan' },
//     { label: 'Vinay', value: 'vinay' },
//     { label: 'Navdeep', value: 'navdeep' },
//     { label: 'Tanush', value: 'tanush' },
//   ]

//   const InchargeOption =[
//     { label: 'Mohit', value: 'mohit' },
//     { label: 'Jass', value: 'jass' },
//     { label: 'Rajat', value: 'rajat' },
//     { label: 'Karan', value: 'karan' },
//     { label: 'Vinay', value: 'vinay' },
//   ]