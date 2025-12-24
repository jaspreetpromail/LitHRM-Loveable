import emailIcon from '@/assets/images/ic_email.svg';
import passwordIcon from '@/assets/images/ic_password.svg';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { AuthModel } from '@/types/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import * as z from 'zod';
import AuthTextField from '../components/auth-text-field';

const schema = z.object({
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  password: z.string().min(1, 'Password is required'),
  deviceType: z.string(),
});

export type LoginInput = z.TypeOf<typeof schema>;

const Login = () => {
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  // const { refetchPermissions, loading } = useRefetchPermissions();

  const form = useForm<LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', deviceType: 'web' },
  });

  const onSubmit: SubmitHandler<LoginInput> = async (values) => {
    try {
      setIsLoading(true);
      const response = await create<LoginInput, AuthModel>('auths/login', values);
      if (!response) return;
      
      // if (response.isSubscriptionExpired) {
      //   navigate(Paths.ORGANIZATION_PLANS, { replace: true });
      //   return;
      // }

      login(response);

      // refetchPermissions();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Fragment>
      <SEO title="Login | Bteam" description="Login page for Bteam" name="Bteam" type="webapp" />
      <div className="flex flex-col justify-center items-center">
        <div className="mb-14 flex flex-col gap-5 items-center justify-center">
          {/* <img src={loginPageLogo || logo} className="h-24" alt="" /> */}
          <Typography variant="h1">Login</Typography>
          <Typography variant="h5" className="text-gray-500">
            Welcome back!
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full md:w-96" noValidate>
            <AuthTextField
              iconPath={emailIcon}
              name="email"
              control={form.control}
              label="Email"
              placeholder="Enter email"
            />

            <AuthTextField
              iconPath={passwordIcon}
              type="password"
              name="password"
              control={form.control}
              label="Password"
              placeholder="Enter password"
            />
            <span className="text-xs font-medium w-max ml-auto block text-primary">
              <Link className="text-base1" to={Paths.FORGOT_PASSWORD}>
                Forgot Password ?
              </Link>
            </span>
            <div className="flex items-center justify-center">
              <LoadingButton
                isLoading={isLoading}
                className="bg-primary py-3 px-20 text-white font-bold rounded hover:bg-primary"
              >
                Log in
              </LoadingButton>
            </div>
          </form>
        </Form>

        <div className="items-center fixed bottom-5 text-gray-400">
          <p>Powered by IntellHRM</p>
        </div>
      </div>
    </Fragment>
  );
};

export default Login;
