import LoadingButton from '@/components/common/loading-button';
import OtpInput from '@/components/common/otp-input';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { useRouteNavigator } from '@/hooks';
import useGetQueryParams from '@/hooks/useGetQueryParams';
import { create, search } from '@/http/generic-api';
import { useThemeStore } from '@/stores/theme';
import { useAuthStore } from '@/stores';
import { AuthModel } from '@/types/auth';
import { IOrganizationPlan } from '@/types/plans';
import { ISubscription, PlanPurchaseRequest } from '@/types/subscription';
import { updateBrowserHost } from '@/utils/updateDomainConfig';
import { zodResolver } from '@hookform/resolvers/zod';
import { Fragment, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

const VerifySchema = z.object({
  otp: z.string().min(4, 'Enter 4 digit OTP').max(4, 'Enter 4 digit OTP'),
});

type VerifyInput = z.infer<typeof VerifySchema>;

const shouldRedirectToSubdomain = import.meta.env.VITE_ENABLE_SUBDOMAIN_REDIRECT === 'true';

const VerifyAccount = () => {
  const query = useGetQueryParams();
  const authTokenId = query.authTokenId;
  const { login } = useAuthStore();
  const { loginPageLogo } = useThemeStore();
  const { goToRoute } = useRouteNavigator();
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [validity, setValidity] = useState<'monthly' | 'yearly'>('monthly');
  const { user } = useAuthStore();

  const form = useForm<VerifyInput>({
    resolver: zodResolver(VerifySchema),
    defaultValues: {
      otp: '',
    },
  });

  const {
    setValue,
    watch,
  } = form;

  const submitVerify = async (values: VerifyInput) => {
    if (!authTokenId) {
      return;
    }

    try {
      const response = await create<unknown, AuthModel>('/organizations/verifyOTP', {
        authTokenId,
        activationCode: values.otp,
      });
      login(response);

      if (response?.organization?.id) {
        try {
          const plansResponse = await search<IOrganizationPlan[]>('/plans', {
            query: { organization: response.organization.id },
          });
          const plans = plansResponse?.items as unknown as IOrganizationPlan[];
          const freePlan = plans?.find((p) => p.isFree);

          if (freePlan) {
            await fetchSubscriptions(freePlan, response.organization.id);
            if (import.meta.env.MODE === 'production' && response?.organization?.hostName) {
              updateBrowserHost(response.organization.hostName, 'dashboard');
            } else {
              goToRoute(Paths.DASHBOARD, true);
            }
            login(response);
            return;
          }
        } catch (error) {
          toast.error(error instanceof Error ? error.message : String(error));
        }
      }

      if (import.meta.env.PROD && shouldRedirectToSubdomain) {
        const subHostName = sessionStorage.getItem('hostName') || '';

        if (!location.hostname.startsWith(subHostName) && location.hostname !== 'localhost') {
          const url = new URL(location.href);
          const hostParts = url.hostname.split('.');
          hostParts[0] = subHostName;
          url.hostname = hostParts.join('.');
          location.href = `${url.origin}${Paths.ORGANIZATION_PLANS}`;
          return;
        }
      }

      goToRoute(Paths.ORGANIZATION_PLANS, true);

    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const fetchSubscriptions = async (selectedPlan: IOrganizationPlan, orgId?: string) => {
    const organizationId = orgId || user?.organization?.id;
    if (!organizationId) {
      return;
    }
    setIsPurchasing(true);
    try {
      await create<PlanPurchaseRequest, ISubscription>('subscriptions/purchase', {
        organizationId,
        planId: selectedPlan.id,
        billingPeriod: validity,
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleResendOTP = async () => {
    if (!canResend || !authTokenId) return;

    try {
      await create('/auths/resendOtp', { authTokenId });
      setCountdown(30);
      setCanResend(false);
      setValue('otp', '');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  return (
    <Fragment>
      <SEO title="Verify email" description="Verify email page" name="" type="article" />
      <div className="flex flex-col justify-left items-left">
        <div className="mb-10 flex flex-col gap-4 items-left justify-left">
          <img src={loginPageLogo || '/icons/login-page-logo.svg'} className="h-16 w-40 mb-4 object-contain" alt="" />
          <Typography variant="h3">
            Verify your account
          </Typography>
          <Typography variant="small" className="text-[#5F5F6E]">
            Enter the verification code sent to your registered email address
          </Typography>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(submitVerify)} className="space-y-6 w-full">
            {/* OTP Input */}
            <OtpInput
              value={watch('otp')}
              valueLength={4}
              onChange={(value) => setValue('otp', value, { shouldValidate: true })}
              className="w-12 h-12 border-primary focus:ring-primary focus:ring-2 focus:outline-none"
            />

            <button
              type="button"
              onClick={handleResendOTP}
              disabled={!canResend}
              className={`text-sm font-medium ${canResend ? 'text-primary hover:underline cursor-pointer'
                : 'text-gray-400 cursor-not-allowed'
                }`}
            >
              {canResend ? 'Resend OTP' : `Resend OTP in ${countdown}s`}
            </button>

            <div className="flex items-center justify-center">
              <LoadingButton isLoading={form.formState.isSubmitting} className="w-full font-bold">Verify</LoadingButton>
            </div>
          </form>
        </Form>
      </div>
    </Fragment>
  );
};

export default VerifyAccount;
