import { z } from 'zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { Typography } from '@/components/common/typography';
import { create } from '@/http/generic-api';
import { IAddEmployee, IEmployee } from '@/types/employee';
import { Paths } from '@/constants';
import { useNavigate } from 'react-router-dom';

const Schema = z.object({
  casualLeaveCount: z.union([
    z.string().min(1, 'Casual Leave is required'),
    z.number().min(1, 'Casual Leave is required'),
  ]),
  halfLeaveCount: z.union([z.string().min(1, 'Half Leave is required'), z.number().min(1, 'Half Leave is required')]),
  emergencyLeaveCount: z.union([
    z.string().min(1, 'Emergency Leave is required'),
    z.number().min(1, 'Emergency Leave is required'),
  ]),
  shortLeaveCount: z.union([
    z.string().min(1, 'Short Leave is required'),
    z.number().min(1, 'Short Leave is required'),
  ]),
});

export type LeaveDetailsInput = z.TypeOf<typeof Schema>;

const LeaveDetails = () => {
  const navigate = useNavigate();
  const {
    personalInfo,
    officialInfo,
    salary,
    taxInfo,
    leaveDetails,
    password,
    setFormData,
    completeStep,
    resetFormData,
  } = useAddEmployeeFormStore();

  const form = useForm<LeaveDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      casualLeaveCount: leaveDetails?.casualLeaveCount || '',
      halfLeaveCount: leaveDetails?.halfLeaveCount || '',
      emergencyLeaveCount: leaveDetails?.emergencyLeaveCount || '',
      shortLeaveCount: leaveDetails?.shortLeaveCount || '',
    },
  });

  const onSubmit: SubmitHandler<LeaveDetailsInput> = async (values) => {
    setFormData({ leaveDetails: values });
    completeStep(EmployeeFormSteps.LeaveDetails);
    const payload = {
      user: {
        fullName: personalInfo?.fullName,
        phone: personalInfo?.phone,
        email: personalInfo?.email,
        authMethod: 'email',
        password: password?.password,
      },
      profile: {
        imgUrl: personalInfo?.imgUrl,
        dob: personalInfo?.dob,
        address: personalInfo?.address,
        bloodGroup: personalInfo?.bloodGroup,
        ...officialInfo,
        salaryInformation: {
          ...salary,
        },
        taxInformation: {
          ...taxInfo,
        },
        leaveDetails: {
          ...values,
        },
      },
    };

    const response = await create<IAddEmployee, IEmployee>('users', payload);
    navigate(Paths.EMPLOYEES);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <Typography variant="h4">Add Leave Details</Typography>
        <Typography variant="small">Add your leave details below to add employee</Typography>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            type="number"
            name="casualLeaveCount"
            control={form.control}
            label="Casual Leaves"
            placeholder="Casual Leaves"
          />
          <TextField
            formClass="w-full"
            type="number"
            name="halfLeaveCount"
            control={form.control}
            label="Half Leave"
            placeholder="Half Leave"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            type="number"
            name="emergencyLeaveCount"
            control={form.control}
            label="Emergency Leaves"
            placeholder="Emergency Leaves"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            type="number"
            name="shortLeaveCount"
            control={form.control}
            label="Short Leaves"
            placeholder="Short Leaves"
          />
        </div>

        <div className="flex items-center gap-4 justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Add Employee
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default LeaveDetails;
