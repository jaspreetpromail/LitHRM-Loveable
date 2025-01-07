import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { useAddEmployeeFormStore } from '../add-employee-form.store';

const schema = z.object({
  esiNumber: z.string().min(1, 'ESINumber Type is required'),
  pfNo: z.string().min(1, 'PF No Type is required'),
});

export type UserInput = z.TypeOf<typeof schema>;

const TaxInfo = () => {
  const { setFormData } = useAddEmployeeFormStore();

  const form = useForm<UserInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      esiNumber: '',
      pfNo: '',
    },
  });

  const onSubmit: SubmitHandler<UserInput> = async (values) => {
    // const response = await create<UserInput, AuthModel>('users', values);
    setFormData({ taxInfo: values, step: 'password' });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <TextField
          formClass="w-full"
          name="esiNumber"
          control={form.control}
          label="ESINumber"
          placeholder="ESINumber"
        />
        <TextField formClass="w-full" name="pfNo" control={form.control} label="PFNo" placeholder="PFNo" />

        <div className="flex items-center justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default TaxInfo;
