import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import AuthTextField from '../../../auth/components/auth-text-field';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { useNavigate } from 'react-router-dom';
import { create } from '@/http/generic-api';
import { IAddEmployee, IEmployee, ILeaveDetails, IOfficialInfo, ISalaryInformation, ISetPassword } from '@/types/employee';
import { Paths } from '@/constants';
import { removeEmptyKeysValues } from '@/utils/helpers';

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
  // const { setFormData, completeStep, password } = useAddEmployeeFormStore();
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
      // currentStep: EmployeeFormSteps.SalaryDetails,
    });
    // completeStep(EmployeeFormSteps.SetPassword);
    const payload = {
      user: {
        fullName: personalInfo?.fullName,
        phone: personalInfo?.phone,
        email: personalInfo?.email,
        authMethod: 'email',
        password: values.password,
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
        }),
        ...(Object.keys(removeEmptyKeysValues(officialInfo as IOfficialInfo)).length > 0 && {
            ...removeEmptyKeysValues(officialInfo as IOfficialInfo),
        }),
      },
    };

    try {
      await create<IAddEmployee, IEmployee>('users', payload);
      resetFormData();
      navigate(Paths.EMPLOYEES);
    }  catch (error: any) {
      console.error('Error creating employee:', error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-10">
          <div className="flex justify-center">
            <img src="/images/setPassword-img.png" className="h-60" alt="" />
          </div>
          <div className="pt-4 pb-5">
            <Typography variant="h4">Setup Employee ID Password</Typography>
            <Typography variant="small">Create new password for Employee which will be sent to email ID</Typography>
          </div>
          <div className="flex gap-4 w-full">
            <AuthTextField
              isMandatory={true}
              type="password"
              name="password"
              control={form.control}
              label="Password"
              placeholder="Password"
            />
            <AuthTextField
              isMandatory={true}
              type="password"
              name="confirmPassword"
              control={form.control}
              label="confirmPassword"
              placeholder="Confirm Password"
            />
          </div>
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
