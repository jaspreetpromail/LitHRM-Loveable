import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TagsInput from '@/components/form/tags-input';
import TextField from '@/components/form/text-field';
import SelectField from '@/components/form/select-field';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { create, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IOrganizationPlan } from '@/types/plans';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { CURRENCY_OPTIONS } from '@/constants/select-options';
import { Typography } from '@/components/common/typography';

interface AddEditPlanProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Plan is required'),
  monthlyPrice: z.number().min(0, 'Monthly price cannot be negative'),
  currency: z.enum(['USD', 'INR'], { message: 'Currency is required' }),
  yearlyDiscountPercent: z
    .number()
    .min(0, 'Yearly discount must be at least 0')
    .max(100, 'Yearly discount cannot exceed 100'),
  employeeCount: z.number().min(0, 'Employee count must be at least 0'),
  gstPercent: z.number().min(0, 'gst Percent must be at least 0').max(100, 'gstPercent cannot exceed 100'),
  storageCapacityGB: z.number().min(0, 'Storage capacity must be at least 0'),
  // platformFee: z.number().min(0, 'Platform fee must be at least 0'),
  razorpayPlanId: z.string().optional().nullable(),
  features: z.array(z.string().min(1, 'Feature cannot be empty')).min(1, 'At least one feature is required'),
  isFree: z.boolean().default(false),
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
      currency: 'INR',
      yearlyDiscountPercent: 0,
      employeeCount: 0,
      gstPercent: 0,
      storageCapacityGB: 0,
      // platformFee: 0,
      razorpayPlanId: null,
      features: [],
      isFree: false,
    },
  });

  const onSubmit: SubmitHandler<PlansDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
      monthlyPrice: values.monthlyPrice,
      currency: values.currency,
      yearlyDiscountPercent: values.yearlyDiscountPercent || 0,
      employeeCount: values.employeeCount,
      gstPercent: values.gstPercent || 0,
      // platformFee: values.platformFee || 0,
      storageCapacityGB: values.storageCapacityGB,
      razorpayPlanId: values.razorpayPlanId || null,
      features: values.features ? values.features.map((feature) => feature.trim()).filter(Boolean) : [],
      isFree: values.isFree ?? false,
    };

    try {
      setLoading(true);
      if (data?.id) {
        const response = await update<PlansDetailsInput, IOrganizationPlan>('plans', data.id, payload);
        if (response) {
          toast.success('Plan updated successfully');
        }
      } else {
        const response = await create<PlansDetailsInput, IOrganizationPlan>('plans', payload);
        if (response) {
          toast.success('Plan created successfully');
        }
      }
      form.reset();
      fetchAgain();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
      gstPercent: data.priceBreakdown?.gstPercent ?? data.gstPercent ?? 0,
      storageCapacityGB: data.storageCapacityGB ?? 0,
      // platformFee: data.platformFee ?? 0,
      razorpayPlanId: data.razorpayPlanId ?? null,
      currency: data.currency ?? 'INR',
      features: data.features ?? [],
      isFree: data.isFree ?? false,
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

  const isFreePlan = form.watch('isFree');

  useEffect(() => {
    if (isFreePlan) {
      form.setValue('monthlyPrice', 0);
      form.setValue('yearlyDiscountPercent', 0);
      form.setValue('gstPercent', 0);
      // form.setValue('platformFee', 0);
    }
  }, [isFreePlan]);

  return (
    <CustomDialog
      className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={title}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between gap-2" noValidate>
          <TextField name="name" label="Plan" placeholder="Enter plan" isMandatory control={form.control} type="text" />

          <Controller
            name="isFree"
            control={form.control}
            render={({ field }) => (
              <div className="flex items-center gap-3 text-xs font-medium text-[#4A4949]">
                <Typography variant='body'>Is Free Plan</Typography>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </div>
            )}
          />

          {!isFreePlan && (
            <>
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
              <SelectField
                name="currency"
                label="Currency"
                placeholder="Select currency"
                isMandatory
                control={form.control}
                options={CURRENCY_OPTIONS}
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
            </>
          )}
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

          {!isFreePlan && (
            <TextField
              name="gstPercent"
              label="GST Tax"
              placeholder="Enter GST tax"
              isMandatory
              control={form.control}
              type="number"
              min={0}
              max={100}
              step="0.01"
            />
          )}

          <TextField
            name="storageCapacityGB"
            label="Storage Capacity (GB)"
            placeholder="Enter storage capacity"
            isMandatory
            control={form.control}
            type="number"
            min={0}
            step="1"
          />

          {/* {!isFreePlan && (
            <TextField
              name="platformFee"
              label="Platform Fee"
              placeholder="Enter platform fee"
              isMandatory
              control={form.control}
              type="number"
              min={0}
              step="0.01"
            />
          )} */}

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
