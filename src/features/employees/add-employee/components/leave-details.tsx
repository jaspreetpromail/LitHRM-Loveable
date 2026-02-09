import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { IAddEmployee, IEmployee, ILeaveDetails, ISalaryInformation } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import toast from 'react-hot-toast';

const Schema = z.object({
  casualLeaveCount: z.union([z.string(), z.number()]),
  halfLeaveCount: z.union([z.string(), z.number()]),
  emergencyLeaveCount: z.union([z.string(), z.number()]),
  shortLeaveCount: z.union([z.string(), z.number()]),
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
    reset,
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
    try {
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
          ...removeEmptyKeysValues({
            imgUrl: personalInfo?.imgUrl,
            dob: personalInfo?.dob,
            address: personalInfo?.address,
            bloodGroup: personalInfo?.bloodGroup,
            panNumber: taxInfo?.panNumber,
            aadharNumber: taxInfo?.aadharNumber,
            esiAccount: taxInfo?.esiNumber,
            pfAccount: taxInfo?.pfNo,
            customFields: taxInfo?.customFields,
          }),
          ...officialInfo,

          ...(Object.keys(removeEmptyKeysValues(salary as ISalaryInformation)).length > 0 && {
            salaryInformation: removeEmptyKeysValues(salary as ISalaryInformation),
          }),

          ...(Object.keys(removeEmptyKeysValues(values as ILeaveDetails)).length > 0 && {
            leaveDetails: removeEmptyKeysValues(values as ILeaveDetails),
          }),
        },
      };

      await create<IAddEmployee, IEmployee>('users', payload);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      reset();
      navigate(Paths.EMPLOYEES);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4">
          <div className="flex justify-between">
            <div>
              <Typography variant="h4">Add Leave Details</Typography>
              <Typography variant="small">Add Employee Leave Details</Typography>
            </div>
            <div className=" bg-[#058BF7] rounded-lg text-center pt-2 px-4">
              <h3 className="text-white text-sm font-bold">12</h3>
              <h4 className="text-white text-xs">Total Leaves</h4>
            </div>
          </div>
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
        </div>
        <div className="flex items-center gap-4 justify-center">
          <LoadingButton className="py-3 px-20 font-bold">
            Add Employee
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default LeaveDetails;
