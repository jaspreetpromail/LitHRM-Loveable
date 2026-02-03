import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import TextFields from '@/features/auth/components/text-fileds';
import { useRouteNavigator } from '@/hooks';
import { create } from '@/http/generic-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Building2 } from 'lucide-react';
import { Mail, Lock, User, Building, Globe } from 'lucide-react';
import { Fragment, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { z } from 'zod';

const Schema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  companyName: z.string().min(1, 'Company name is required'),
  hostName: z.string().min(1, 'Host name is required'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

interface SignUpResponse {
  authTokenId?: string;
  orgId?: string;
}

export type SignUpInput = z.infer<typeof Schema>;

const SignUp = () => {
  const { goToRouteWithQueryParams } = useRouteNavigator();

  const form = useForm<SignUpInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fullName: '',
      companyName: '',
      hostName: '',
      email: '',
      password: '',
    },
  });

  const companyNameValue = form.watch('companyName');
  const hostNameValue = form.watch('hostName');

  useEffect(() => {
    const trimmed = companyNameValue.trim();
    const spaceIndex = trimmed.indexOf(' ');
    const firstWord = spaceIndex === -1 ? trimmed : trimmed.slice(0, spaceIndex);

    const normalized = firstWord
      .split('')
      .filter((char) => {
        const isLetter = (char >= 'A' && char <= 'Z') || (char >= 'a' && char <= 'z');
        const isNumber = char >= '0' && char <= '9';
        return isLetter || isNumber || char === '-';
      })
      .join('')
      .toLowerCase();

    if (normalized && hostNameValue !== normalized) {
      form.setValue('hostName', normalized);
    }
  }, [companyNameValue, hostNameValue, form.setValue]);

  const onSubmit = async (payload: SignUpInput) => {

    try {
      const response = await create<SignUpInput, SignUpResponse>('/organizations/signUp', payload);

      if (response && response.authTokenId) {
        goToRouteWithQueryParams(Paths.VERIFY_ACCOUNT, { authTokenId: response.authTokenId }, true);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const API_URL = import.meta.env.VITE_API_URL;

  const getHostNameFromApiUrl = () => {
    try {
      const url = new URL(API_URL);
      const hostParts = url.hostname.split('.');

      if (hostParts[0] === 'app') {
        hostParts.shift();
      }
      return hostParts[0];
    } catch {
      return '';
    }
  };

  useEffect(() => {
    const hostFromUrl = getHostNameFromApiUrl();

    if (hostFromUrl) {
      form.setValue('hostName', hostFromUrl);
    }
  }, [form]);


  return (
    <Fragment>
      <SEO title="Sign up" description="Sign up page for clients" name="" type="webapp" />

      <div className="flex flex-col justify-left items-left">
        <div className="mb-10 flex flex-col gap-4 items-left justify-left">
          <img src="/icons/login-page-logo.svg" className="h-12 w-28" alt="" />
          <Typography variant="h3">
            Create your account
          </Typography>
          <Typography variant="small" className="text-gray-500">
            Enter your information to create a new account
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 w-full">
            <TextFields
              icon={<User className="size-5 text-gray-400" />}
              name="fullName"
              control={form.control}
              type="text"
              //  label="Full Name" 
              placeholder="Full Name" />

            <TextFields
              icon={<Building2 className="size-5 text-gray-400" />}
              name="companyName"
              control={form.control}
              type="text"
              // label="Company Name"
              placeholder="Enter Company Name"
            />

            <TextFields
              icon={<Globe className="size-5 text-gray-400" />}
              name="hostName"
              control={form.control}
              type="text"
              // label="Host Name"
              placeholder="Enter Host Name"
            />

            <TextFields
              icon={<Mail className="size-5 text-gray-400" />}
              name="email"
              control={form.control}
              type="email"
              //  label="Email" 
              placeholder="Enter Email" />

            <div className="pb-4">
              <TextFields
                icon={<Lock className="size-5 text-gray-400" />}
                name="password"
                control={form.control}
                type="password"
                // label="Password"
                placeholder="Enter Password"
              />
            </div>
            <div className='flex items-center justify-center'>
              <LoadingButton isLoading={form.formState.isSubmitting} className="w-full font-bold">
                Sign up
              </LoadingButton>
            </div>

          </form>
        </Form>
        <div className="flex justify-center items-center mt-8">
          <Typography variant="small" className="text-gray-500 text-center">
            Already have an account? <Link to={Paths.LOGIN} className="text-primary">Login</Link>
          </Typography>
        </div>
      </div>
    </Fragment>
  );
};

export default SignUp;
