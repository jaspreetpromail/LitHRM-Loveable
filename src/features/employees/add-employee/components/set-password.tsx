import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import TextField from '@/components/form/text-field';
import LoadingButton from '@/components/common/loading-button';

const schema = z
  .object({
    password: z
      .string()
      .min(1, 'Password is required')
      .regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/, {
        message: 'At least 8 characters with uppercase, lowercase, number, and special character.',
      }),
    confirmPassword: z.string().min(1, 'Confirm Password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  });

export type SetPasswordInput = z.TypeOf<typeof schema>;

const SetPassword = () => {
  const { setFormData, completeStep, password } = useAddEmployeeFormStore();

  const form = useForm<SetPasswordInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      password: password?.password || '',
      confirmPassword: password?.confirmPassword || '',
    },
  });

  const onSubmit: SubmitHandler<SetPasswordInput> = async (values) => {
    setFormData({
      password: values,
      currentStep: EmployeeFormSteps.SalaryDetails,
    });
    completeStep(EmployeeFormSteps.SetPassword);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <div className="flex gap-4 w-full">
          <TextField
            formClass="w-full"
            name="password"
            control={form.control}
            label="Password"
            placeholder="Password"
          />
          <TextField
            formClass="w-full"
            name="confirmPassword"
            control={form.control}
            label="Confirm Password"
            placeholder="Confirm Password"
          />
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

export default SetPassword;
