import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as z from 'zod';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Form } from '@/components/ui/form';
import TextField from '@/components/form/text-field';
import { Paths } from '@/constants';
import { Typography } from '@/components/common/typography';
import { create } from '@/http/generic-api';
import { useThemeStore } from '@/stores/theme';
import { Mail } from 'lucide-react';
import TextFields from '../components/text-fileds';

interface ForgotPasswordResponse {
  authTokenId: string;
}

export const ForgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
});

export type ForgotPasswordInput = z.TypeOf<typeof ForgotPasswordSchema>;

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { loginPageLogo } = useThemeStore();

  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(ForgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const email = form.getValues('email');

  const onSubmit: SubmitHandler<ForgotPasswordInput> = async (data) => {
    const values = { ...data, authMethod: 'email' };
    const response = await create<ForgotPasswordInput, ForgotPasswordResponse>('auths/forgotPassword', values);
    navigate(Paths.OTP, { state: { email, authTokenId: response.authTokenId, type: 'forgot' } });
  };

  return (
    <Fragment>
      <SEO title="Forgot password" description="Forgot password" name="" type="webapp" />
      <div className="flex flex-col justify-left items-left">
        <div className="mb-10 flex flex-col gap-4 items-left justify-left">
          <img src={loginPageLogo || '/icons/login-page-logo.svg'} className="h-16 w-40 mb-4 object-contain" alt="" />
          <div className="flex gap-2">
            <Typography variant="h3">Forgot</Typography>
            <Typography variant="h3" className="text-primary">
              Password
            </Typography>
          </div>
          <Typography variant="small" className="text-[#5F5F6E]">
            Forgot your password? That&apos;s ok, it happens. Click on the button below to reset your password.
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <TextFields
              icon={<Mail className="size-5 text-gray-400" />}
              name="email"
              control={form.control}
              placeholder="Enter email"
            />
            <div className="flex items-center justify-center pt-6">
              <LoadingButton className="w-full font-bold">Submit</LoadingButton>
            </div>
          </form>
        </Form>
      </div>
    </Fragment>
  );
};

export default ForgotPassword;
