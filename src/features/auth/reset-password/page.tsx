import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import * as z from 'zod';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { create } from '@/http/generic-api';
import TextFields from '../components/text-fileds';
import { Lock } from 'lucide-react';
interface LocationState {
  OTPverified: boolean;
  authToken: string;
}

const ResetPasswordSchema = z
  .object({
    password: z.string().min(6, 'Password should be 6 characters.'),
    confirmPassword: z.string().min(6, 'Password should be 6 characters.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  });

export type ResetPasswordInput = z.TypeOf<typeof ResetPasswordSchema>;

interface ResetPasswordPayload {
  password: string;

  token: string;
}

const ResetPassword = () => {
  const { state }: { state: LocationState } = useLocation();

  const navigate = useNavigate();

  if (!!state?.OTPverified === false) {
    return <Navigate to={Paths.FORGOT_PASSWORD} replace />;
  }

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit: SubmitHandler<ResetPasswordInput> = async (data) => {
    await create<ResetPasswordPayload, unknown>('auths/resetPassword', {
      password: data.password,
      token: state.authToken,
    });
    navigate(Paths.LOGIN);
  };

  return (
    <Fragment>
      <SEO
        title="Reset password | Bteam"
        description="Reset password page for project Bteam"
        name="Bcoder."
        type="article"
      />
      <div className="flex flex-col justify-left items-left">
        {/* <div className="flex flex-col gap-2">
          <Typography variant="h2" className="font-semibold">
            Reset
            <Typography as="span" variant="h2" className="font-semibold text-primary">
              password
            </Typography>
          </Typography>
          <Typography variant="small">Enter your new password below.</Typography>
        </div> */}

        <div className="mb-10 flex flex-col gap-4 items-left justify-left">
          <img src="/icons/login-page-logo.svg" className="h-16 w-40 mb-4" alt="" />
          <div className="flex gap-2">
            <Typography variant="h3">Reset</Typography>
            <Typography variant="h3" className="text-primary">
              Password
            </Typography>
          </div>
          <Typography variant="small" className="text-[#5F5F6E]">
            Enter your new password below.
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full" noValidate>
            <TextFields
              icon={<Lock className="size-5 text-gray-400" />}
              type="password"
              name="password"
              control={form.control}
              placeholder="Enter new password"
            />
            <TextFields
              icon={<Lock className="size-5 text-gray-400" />}
              type="password"
              name="confirmPassword"
              control={form.control}
              placeholder="Confirm new password"
            />

            <div className="flex items-center justify-center pt-6">
              <LoadingButton className="w-full font-bold">Reset password</LoadingButton>
            </div>
          </form>
        </Form>
      </div>
    </Fragment>
  );
};

export default ResetPassword;
