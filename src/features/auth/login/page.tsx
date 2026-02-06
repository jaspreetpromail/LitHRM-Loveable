import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useThemeStore } from '@/stores/theme';
import { AuthModel } from '@/types/auth';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import * as z from 'zod';
import TextFields from '../components/text-fileds';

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
        <div className="mb-10 flex flex-col gap-4 items-left justify-left">
          <img src={loginPageLogo || '/icons/login-page-logo.svg'} className="h-[64px] w-[160px] mb-4 object-contain" alt="" />
          <Typography variant="h3" className='font-b'>Log in to your account</Typography>
          <Typography variant="small" className="text-[#5F5F6E]">
            Enter you email address and password to login
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full" noValidate>
            <TextFields
              icon={<Mail className="size-5 text-gray-400" />}
              name="email"
              control={form.control}
              placeholder="Enter email"
            />

            <TextFields
              icon={<Lock className="size-5 text-gray-400" />}
              type={showPassword ? "text" : "password"}
              name="password"
              control={form.control}
              placeholder="Enter password"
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
