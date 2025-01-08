import LoadingButton from '@/components/common/loading-button';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';

const schema = z.object({
  basicPay: z.union([z.string().min(1, 'BasicPay is required'), z.number().min(1, 'BasicPay is required')]),
  hra: z.union([z.string().min(1, 'HRA is required'), z.number().min(1, 'HRA is required')]),
  medicalAllowance: z.union([
    z.string().min(1, 'Medical Allowance is required'),
    z.number().min(1, 'Medical Allowance is required'),
  ]),
  otherAllowance: z.union([
    z.string().min(1, 'Other Allowance is required'),
    z.number().min(1, 'Other Allowance is required'),
  ]),
  professionalTax: z.union([
    z.string().min(1, 'Professional Tax is required'),
    z.number().min(1, 'Professional Tax is required'),
  ]),
  epf: z.union([z.string().min(1, 'EPF is required.'), z.number().min(1, 'EPF is required.')]),
  esi: z.union([z.string().min(1, 'ESI is required.'), z.number().min(1, 'ESI is required.')]),
});

export type SalaryDetailsInput = z.TypeOf<typeof schema>;

const SalaryDetails = () => {
  const { salary, setFormData, completeStep } = useAddEmployeeFormStore();

  const form = useForm<SalaryDetailsInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      basicPay: salary?.basicPay || '',
      hra: salary?.hra || '',
      medicalAllowance: salary?.medicalAllowance || '',
      otherAllowance: salary?.otherAllowance || '',
      professionalTax: salary?.professionalTax || '',
      epf: salary?.epf || '',
      esi: salary?.esi || '',
    },
  });

  const onSubmit: SubmitHandler<SalaryDetailsInput> = async (values) => {
    setFormData({ salary: values, currentStep: EmployeeFormSteps.LeaveDetails });
    completeStep(EmployeeFormSteps.SalaryDetails);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <Typography variant="h4">Add Salary Info</Typography>
        <Typography variant="small">Add your salary details below to add employee</Typography>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            type="number"
            formClass="w-full"
            name="basicPay"
            control={form.control}
            label="Basic Pay"
            placeholder="Basic Pay"
          />
          <TextField type="number" formClass="w-full" name="hra" control={form.control} label="HRA" placeholder="HRA" />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            type="number"
            formClass="w-full"
            name="medicalAllowance"
            control={form.control}
            label="Medical Allowance"
            placeholder="Medical Allowance"
          />
          <TextField
            type="number"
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
            type="number"
            formClass="w-full"
            name="professionalTax"
            control={form.control}
            label="Professional Tax"
            placeholder="Professional Tax"
          />
          <TextField type="number" formClass="w-full" name="epf" control={form.control} label="EPF" placeholder="EPF" />
          <TextField type="number" formClass="w-full" name="esi" control={form.control} label="ESI" placeholder="ESI" />
        </div>

        <div className="flex items-center gap-4 justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
          <Button type="submit" variant={'outline'} className="rounded-sm text-xs font-bold">
            Skip
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default SalaryDetails;
