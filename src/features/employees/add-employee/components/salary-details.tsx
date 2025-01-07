import LoadingButton from '@/components/common/loading-button';

import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';

import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAddEmployeeFormStore } from '../add-employee-form.store';
import { Typography } from '@/components/common/typography';

const schema = z.object({
  basicPay: z.string().min(1, 'BasicPay is required'),
  hra: z.string().min(1, 'HRA is required'),
  medicalAllowance: z.string().min(1, 'Medical Allowance is required'),
  otherAllowance: z.string().min(1, 'Other Allowance is required'),
  professionalTax: z.string().min(1, 'Professional Tax is required'),
  epf: z.string().min(1, 'EPF is required.'),
  esi: z.string().min(1, 'ESI is required.'),
});

export type UserInput = z.TypeOf<typeof schema>;

const SalaryDetails = () => {
  const { setFormData } = useAddEmployeeFormStore();

  const form = useForm<UserInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      basicPay: '',
      hra: '',
      medicalAllowance: '',
      otherAllowance: '',
      professionalTax: '',
      epf: '',
      esi: '',
    },
  });

  const onSubmit: SubmitHandler<UserInput> = async (values) => {
    // const response = await create<UserInput, AuthModel>('users', values);
    setFormData({ salary: values, step: 'leaveDetails' });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <Typography variant="h4">Add Salary Info</Typography>
        <Typography variant="small">Add your salary details below to add employee</Typography>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="basicPay"
            control={form.control}
            label="Basic Pay"
            placeholder="Basic Pay"
          />
          <TextField formClass="w-full" name="hra" control={form.control} label="HRA" placeholder="HRA" />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="medicalAllowance"
            control={form.control}
            label="Medical Allowance"
            placeholder="Medical Allowance"
          />
          <TextField
            formClass="w-full"
            name="otherAllowance"
            control={form.control}
            label="Other Allowance"
            placeholder="Other Allowance"
          />
        </div>
        <Typography variant="h4">Deductions</Typography>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="professionalTax"
            control={form.control}
            label="Professional Tax"
            placeholder="Professional Tax"
          />
          <TextField formClass="w-full" name="epf" control={form.control} label="EPF" placeholder="EPF" />
          <TextField formClass="w-full" name="esi" control={form.control} label="ESI" placeholder="ESI" />
        </div>

        <div className="flex items-center justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default SalaryDetails;
