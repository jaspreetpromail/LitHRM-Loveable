import LoadingButton from '@/components/common/loading-button';
import SEO from '@/components/common/seo';
import SignupOtpInput from '@/components/common/signup-otp-input';
import { Typography } from '@/components/common/typography';
import { Paths } from '@/constants';
import { useRouteNavigator } from '@/hooks';
import useGetQueryParams from '@/hooks/useGetQueryParams';
import { create, search } from '@/http/generic-api';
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
  const { goToRoute } = useRouteNavigator();
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const [validity, setValidity] = useState<'monthly' | 'yearly'>('monthly');
  const { user } = useAuthStore();

  const {
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VerifyInput>({
    resolver: zodResolver(VerifySchema),
    defaultValues: {
      otp: '',
    },
  });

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
            login(response);
            if (import.meta.env.MODE === 'production' && response?.organization?.hostName && shouldRedirectToSubdomain) {
              updateBrowserHost(response.organization.hostName, 'dashboard');
            } else {
              goToRoute(Paths.DASHBOARD, true);
            }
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

      <form onSubmit={handleSubmit(submitVerify)} className="w-[300px] space-y-2 box-shadow rounded-lg p-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center justify-center flex-1">
              <Typography variant="h2" className="font-semibold text-gray-900">
                Verify
                <Typography as="span" variant="h2" className="font-semibold text-primary pl-2">
                  Email
                </Typography>
              </Typography>
            </div>
          </div>
          <div className='flex justify-center items-center text-center mt-1'>
            <Typography variant="small" className='text-gray-500'>Enter the OTP sent to your registration email address.</Typography>
          </div>
        </div>

        {/* OTP Input */}
        <SignupOtpInput
          value={watch('otp')}
          valueLength={4}
          onChange={(value) => setValue('otp', value, { shouldValidate: true })}
        />
        {errors.otp && <span className="text-xs font-medium text-destructive">{errors.otp.message}</span>}

        <div className="flex items-center justify-center pt-2">
          <button
            type="button"
            onClick={handleResendOTP}
            disabled={!canResend}
            className={`text-sm font-medium ${canResend ? 'text-primary hover:underline cursor-pointer' : 'text-gray-400 cursor-not-allowed'
              }`}
          >
            {canResend ? 'Resend OTP' : `Resend OTP in ${countdown}s`}
          </button>
        </div>

        <div className="flex items-center justify-center pt-4">
          <LoadingButton isLoading={isSubmitting}>Verify</LoadingButton>
        </div>
      </form>
    </Fragment>
  );
};

export default VerifyAccount;
