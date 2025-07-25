import emailIcon from '@/assets/images/ic_email.svg';
import passwordIcon from '@/assets/images/ic_password.svg';
import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create, search } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { AuthModel } from '@/types/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import * as z from 'zod';
import logo from '../../../assets/images/bCoder Logo.png';
import AuthTextField from '../components/auth-text-field';
import { useThemeStore } from '@/stores/theme';
import { Typography } from '@/components/common/typography';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import Permission from '@/features/permission/components/add-edit-permissions';

const schema = z.object({
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  password: z.string().min(1, 'Password is required'),
  deviceType: z.string(),
});

export type LoginInput = z.TypeOf<typeof schema>;

const Login = () => {
  const { login } = useAuthStore();
  const { loginPageLogo } = useThemeStore();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { setPermissions } = useUserPermissionsStore();

  const form = useForm<LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', deviceType: 'web' },
  });

  const onSubmit: SubmitHandler<LoginInput> = async (values) => {
    try {
      setIsLoading(true);
      const response = await create<LoginInput, AuthModel>('auths/login', values);
      if (response) {
        login(response);
          fetchPermissions();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await search<Permission>('permissions', {
        serverPaging: false,
        query: { type: 'both' },
      });
      if (response) setPermissions(response.items);
    } catch (error) {
      console.error(error);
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
          <p>Powered by IntalHRM</p>
        </div>
      </div>
    </Fragment>
  );
};

export default Login;
