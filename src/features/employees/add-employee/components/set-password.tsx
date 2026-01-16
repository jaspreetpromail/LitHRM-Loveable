import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { IAddEmployee, IEmployee, IOfficialInfo, ISalaryInformation } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import AuthTextField from '../../../auth/components/auth-text-field';
import { useAddEmployeeFormStore } from '../add-employee-form.store';
import { useAuthStore } from '@/stores';

const schema = z
  .object({
    password: z
      .string()
      .min(1, 'Password is required')
      .regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/, {
        message: 'At least 8 characters with uppercase, lowercase, number, and special character.',
      })
      .optional()
      .or(z.literal('')),
    confirmPassword: z.string().optional().or(z.literal('')),
  })
  .refine((data) => !data.password || data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  });

export type SetPasswordInput = z.TypeOf<typeof schema>;

const SetPassword = () => {
  const navigate = useNavigate();
  const user = useAuthStore((store) => store.user);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const { personalInfo, officialInfo, taxInfo, password, setFormData, salary, reset } = useAddEmployeeFormStore();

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
    });

    const normalizedSalary = salary
      ? {
          ...salary,
          salaryStructure:
            typeof salary.salaryStructure === 'object'
              ? salary.salaryStructure?.id
              : salary.salaryStructure,
        }
      : undefined;

    const payload = {
      user: {
        fullName: personalInfo?.fullName,
        phone: String(personalInfo?.phone),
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
          emergencyContactName: personalInfo?.emergencyContactName,
          emergencyContactNumber: String(personalInfo?.emergencyContactNumber),
          highestEducation: personalInfo?.highestEducation,
          maritalStatus: personalInfo?.maritalStatus,
          permanentAddress: personalInfo?.permanentAddress,
          customFields: taxInfo?.customFields,
        }),
        ...(Object.keys(removeEmptyKeysValues(officialInfo as IOfficialInfo)).length > 0 && {
          ...removeEmptyKeysValues(officialInfo as IOfficialInfo),
        }),
        salaryInformation: {
          ...removeEmptyKeysValues(normalizedSalary as ISalaryInformation),
        },
        organization: user?.organization?.id,
      },
    };

    try {
      setSubmitLoading(true);
      await create<IAddEmployee, IEmployee>('users', payload);
      reset();
      navigate(Paths.EMPLOYEES);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setSubmitLoading(false);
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
          <div className="flex flex-col md:flex-row gap-4 w-full">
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
          <LoadingButton
            isLoading={submitLoading}
            className="bg-primary py-3 px-20 text-white font-bold rounded hover:bg-primary"
          >
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default SetPassword;
