import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { AuthModel } from '@/types/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import * as z from 'zod';
import AuthTextField from '../components/auth-text-field';
import TextField from '@/components/form/text-field';

const schema = z.object({
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  password: z.string().min(1, 'Password is required'),
  deviceType: z.string(),
});

export type LoginInput = z.TypeOf<typeof schema>;

const Login = () => {
  const { login } = useAuthStore();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const form = useForm<LoginInput>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '', deviceType: 'web' },
  });

  useEffect(() => {
    form.reset();
    document.body.style.pointerEvents = 'auto';
    document.body.style.overflow = 'auto';
  }, []);

  const onSubmit: SubmitHandler<LoginInput> = async (values) => {
    try {
      setIsLoading(true);
      const response = await create<LoginInput, AuthModel>('auths/login', values);
      if (!response) return;
      login(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Fragment>
      <SEO title="Login | Bteam" description="Login page for Bteam" name="Bteam" type="webapp" />
      <div className="flex flex-col justify-left items-left">
        <div className="mb-8 flex flex-col gap-5 items-left justify-left">
          <img src="/icons/login-page-logo.svg" className="h-12 w-28" alt="" />
          <Typography variant="h3">Log in to your account</Typography>
          <Typography variant="small" className="text-gray-500">
            Enter you email address and password to login
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full" noValidate>
            <TextField
              icon={<Mail className="size-5 text-gray-500 mr-2" />}
              name="email"
              control={form.control}
              // label="Email"
              placeholder="Enter email"
              className='w-full'
            />

            <TextField
              icon={<Lock className="size-5 text-gray-500 mr-2" />}
              type={showPassword ? "text" : "password"}
              name="password"
              control={form.control}
              // label="Password"
              placeholder="Enter password"
              className='w-full'
              suffix={
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="focus:outline-none flex">
                  {showPassword ? <EyeOff className="size-5 text-gray-500 cursor-pointer" /> : <Eye className="size-5 text-gray-500 cursor-pointer" />}
                </button>
              }
            />
            <span className="text-xs font-medium w-max ml-auto block text-primary">
              <Link className="text-primary" to={Paths.FORGOT_PASSWORD}>
                Forgot Password ?
              </Link>
            </span>
            <div className="flex items-center justify-center mb-10">
              <LoadingButton
                isLoading={isLoading}
                className="w-full font-bold"
              >
                Log in
              </LoadingButton>
            </div>
          </form>
        </Form>
        <div className="flex justify-center items-center mt-8">
          <Typography variant="small" className="text-gray-500 text-center">
            Don’t you have an account? <Link to={Paths.ORGANIZATION_SIGNUP} className="text-primary">Sign Up</Link>
          </Typography>
        </div>
      </div>
    </Fragment>
  );
};

export default Login;
