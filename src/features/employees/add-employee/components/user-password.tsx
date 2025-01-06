import { z } from 'zod';
import { useFormStore } from './user-create.store';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Form } from '@/components/ui/form';
import TextField from '@/components/form/text-field';
import { useStepStore } from './user-step-store';
import LoadingButton from '@/components/common/loading-button';

const schema = z.object({
  password: z.string().min(1, 'Password is required'),
  confirmPassword: z.string().min(1, 'Password is required'),
});

export type UserInput = z.TypeOf<typeof schema>;

const UserPassword = () => {
  const { formData, setFormData } = useFormStore();
  const { setStep } = useStepStore();

  const form = useForm<UserInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      password: '',
    },
  });

  const onSubmit: SubmitHandler<UserInput> = async (values) => {
    // const response = await create<UserInput, AuthModel>('users', values);
    setFormData({ ...values, ...formData });
  };
  console.log(formData);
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

export default UserPassword;
