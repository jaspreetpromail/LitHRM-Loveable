import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TagsInput from '@/components/form/tags-input';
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
  monthlyPrice: z.coerce
    .number({ invalid_type_error: 'monthly price must be a number', required_error: 'monthly price is required' })
    .gt(0, 'monthly price must be greater than 0'),
  yearlyDiscountPercent: z.coerce
    .number({ invalid_type_error: 'Yearly discount must be a number', required_error: 'Yearly discount is required' })
    .min(0, 'Yearly discount must be at least 0')
    .max(100, 'Yearly discount cannot exceed 100'),
  employeeCount: z.coerce
    .number({ invalid_type_error: 'Employee count must be a number', required_error: 'Employee count is required' })
    .min(0, 'Employee count must be at least 0'),
  features: z
    .array(z.string().min(1, 'Feature cannot be empty'))
    .min(1, 'At least one feature is required'),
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
      monthlyPrice: 0,
      yearlyDiscountPercent: 0,
      employeeCount: 0,
      features: [],
    },
  });

  const onSubmit: SubmitHandler<PlansDetailsInput> = async (values) => {
    const payload: Plans = {
      name: values.name,
      monthlyPrice: values.monthlyPrice,
      yearlyDiscountPercent: values.yearlyDiscountPercent,
      employeeCount: values.employeeCount,
      features: values.features.map((feature) => feature.trim()).filter(Boolean),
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
      monthlyPrice: data.monthlyPrice ?? 0,
      yearlyDiscountPercent: data.yearlyDiscountPercent ?? 0,
      employeeCount: data.employeeCount ?? 0,
      features: data.features ?? [],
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
            name="monthlyPrice"
            label="Monthly Price"
            placeholder="Enter Monthly price"
            isMandatory
            control={form.control}
            type="number"
            min={0}
            step="0.01"
          />
          <TextField
            name="yearlyDiscountPercent"
            label="Yearly Discount (%)"
            placeholder="Enter yearly discount"
            isMandatory
            control={form.control}
            type="number"
            min={0}
            max={100}
            step="0.01"
          />
          <TextField
            name="employeeCount"
            label="Employee Count"
            placeholder="Enter employee count"
            isMandatory
            control={form.control}
            type="number"
            min={0}
            step="1"
          />
          <TagsInput name="features" label="Features" placeholder="Add feature" control={form.control} />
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
