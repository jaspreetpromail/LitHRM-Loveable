import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { IAddEmployee, IEmployee, IOfficialInfo, IUpdate } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import AuthTextField from '../../../auth/components/auth-text-field';
import { useAddEmployeeFormStore } from '../add-employee-form.store';
import { useState } from 'react';
import toast from 'react-hot-toast';

const schema = z
  .object({
    password: z
      .string()
      .min(1, 'Password is required')
      .regex(/^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/, {
        message: 'At least 8 characters with uppercase, lowercase, number, and special character.',
      }).optional().or(z.literal('')),
    confirmPassword: z.string().optional().or(z.literal('')),
  })
  .refine((data) => !data.password || data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  });

export type SetPasswordInput = z.TypeOf<typeof schema>;

const SetPassword = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [serachParams] = useSearchParams();
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const { personalInfo, officialInfo, taxInfo, password, setFormData, reset } = useAddEmployeeFormStore();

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
        }),
        ...(Object.keys(removeEmptyKeysValues(officialInfo as IOfficialInfo)).length > 0 && {
          ...removeEmptyKeysValues(officialInfo as IOfficialInfo),
        }),

      },
    };

    const update = {
      userId: serachParams.get('userId'),
      ...personalInfo,
      ...officialInfo,
      ...taxInfo,
    };

    const filterdPaload = removeEmptyKeysValues(update as IUpdate);

    try {
      setSubmitLoading(true);

      if (id) {
        await create<IUpdate, IEmployee>('profiles/createAndUpdate', filterdPaload);
        toast.success('Employee updated successfully');
      } else {
        await create<IAddEmployee, IEmployee>('users', payload);
        toast.success('Employee added successfully');
      }
      reset();
      navigate(Paths.EMPLOYEES);
    } catch (error: any) {
      toast.error('Error Adding employee');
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
          <LoadingButton
            isLoading={submitLoading}
            className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400"
          >
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default SetPassword;
