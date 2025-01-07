import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { useAddEmployeeFormStore } from '../add-employee-form.store';
import { Typography } from '@/components/common/typography';

const schema = z.object({
  casualLeaveCount: z.string().min(1, 'Casual Leave is required'),
  halfLeaveCount: z.string().min(1, 'Half Leave is required'),
  emergencyLeaveCount: z.string().min(1, 'Emergency Leave is required'),
  shortLeaveCount: z.string().min(1, 'Short Leave is required'),
});

export type UserInput = z.TypeOf<typeof schema>;

const LeaveDetails = () => {
  const { personalInfo, officialInfo, password, salary, taxInfo, leaveDetails, setFormData } = useAddEmployeeFormStore();

  const form = useForm<UserInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      casualLeaveCount: '',
      halfLeaveCount: '',
      emergencyLeaveCount: '',
      shortLeaveCount: '',
    },
  });

  const onSubmit: SubmitHandler<UserInput> = async (values) => {
    // const response = await create<UserInput, AuthModel>('users', values);
    setFormData({ leaveDetails: values, step: 'leaveDetails' });
    console.log({ personalInfo, officialInfo, password, salary, taxInfo, leaveDetails, })
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <Typography variant="h4">Add Salary Info</Typography>
        <Typography variant="small">Add your salary details below to add employee</Typography>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="casualLeaveCount"
            control={form.control}
            label="Casual Leaves"
            placeholder="Casual Leaves"
          />
          <TextField
            formClass="w-full"
            name="halfLeaveCount"
            control={form.control}
            label="Half Leave"
            placeholder="Half Leave"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="emergencyLeaveCount"
            control={form.control}
            label="Emergency Leaves"
            placeholder="Emergency Leaves"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="shortLeaveCount"
            control={form.control}
            label="Short Leaves"
            placeholder="Short Leaves"
          />
        </div>

        <div className="flex items-center justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Add Employee
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default LeaveDetails;
