import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Constants, Paths } from '@/constants';
import useGetQueryParams from '@/hooks/useGetQueryParams';
import { create, get } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { IOrganizationPlan } from '@/types/plans';
import { ISubscription, PaymentResponse, PlanPurchaseRequest, VerifyPaymentRequest } from '@/types/subscription';
import { ArrowLeft, HardDrive, HeadphonesIcon, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';

const BuyPlan = () => {
  const { id: planId } = useParams();
  const query = useGetQueryParams();
  const isYearly = query.validity === 'yearly';
  const { user } = useAuthStore();

  const [plan, setPlan] = useState<IOrganizationPlan | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const navigate = useNavigate();

  const fetchPlan = async () => {
    if (!planId) return;
    setLoading(true);
    try {
      const response = await get<IOrganizationPlan>('/plans', {
        id: planId,
        serverPageInput: {
          query: { organization: user?.organization?.id },
        },
      });
      setPlan(response);
    } catch (error) {
      setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, [planId]);

  const validityLabel = isYearly ? 'per year' : 'per month';
  const pricingBreakdown = isYearly ? plan?.pricingBreakdown?.yearly : plan?.pricingBreakdown?.monthly;

  const maxUsers = plan?.employeeCount;
  const userAccessDisplay = maxUsers ? `Up to ${maxUsers} users` : '-';

  const handlePurchase = async () => {
    if (!planId) {
      toast.error('Missing plan selection. Please go back and choose a plan again.');
      return;
    }

    console.log(user)

    if (!user?.organization?.id) return;
    console.log('hit')
    setIsPurchasing(true);
    try {
      const response = await create<PlanPurchaseRequest, ISubscription>('subscriptions/purchase', {
        organizationId: user?.organization?.id,
        planId,
        billingPeriod: query?.validity,
      });
      const subscriptionId = response.razorpaySubscriptionId;

      // if (plan?.isFree) {
      //   window.location.href = Paths.LOGIN;
      //   return;
      // }

      const options = {
        key: Constants.RAZORPAY_KEY_ID,
        subscription_id: subscriptionId,
        name: 'LITCODE',
        description: `${isYearly ? 'Yearly' : 'Monthly'} Subscription`,
        handler: async function (response: PaymentResponse) {
          console.log('Razorpay handler response', response);
          
          try {
          
            const verificationResponse = await create<VerifyPaymentRequest, any>('/subscriptions/verify-payment', {
              razorpaySubscriptionId: response.razorpay_subscription_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (verificationResponse.message === 'Payment verified successfully') {
              window.location.href = Paths.LOGIN;
            } else {
              window.location.href = Paths.ORGANIZATION_PLANS;
            }
          } catch (error) {
            window.location.href = Paths.ORGANIZATION_PLANS;
          }
        },
        modal: {
          ondismiss: function () {
            window.location.href = Paths.ORGANIZATION_PLANS;
          },
        },
        theme: {
          color: '#3399cc',
        },
      };

      const rzp = new window.Razorpay(options);
      console.log('Opening Razorpay checkout for subscription', subscriptionId);
      rzp.open();
    } catch (error: any) {
      console.error('Failed to initiate plan purchase:', error);
    } finally {
      setIsPurchasing(false);
    }
  };


  if (!planId) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Typography variant="h2">Plan not found</Typography>
          <Typography variant="body-small">
            We couldn&apos;t locate the plan you&apos;re looking for. Please go back and select a plan to view its
            details.
          </Typography>
          <Button onClick={() => navigate('/organization/plans')}>Back to Plans</Button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Typography variant="h2">Loading plan details...</Typography>
        </div>
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Typography variant="h2">Plan not found</Typography>
          <Typography variant="body-small">
            We couldn&apos;t locate the plan you&apos;re looking for. Please go back and select a plan to view its
            details.
          </Typography>
          <Button onClick={() => navigate('/organization/plans')}>Back to Plans</Button>
        </div>
      </div>
    );
  }

  const currencySymbol = plan.currencyDetail?.currencySymbol ?? '';

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-5xl space-y-6 animate-fade-in">
        <Button
          className="mb-4 w-fit bg-white hover:bg-gray-50 text-black"
          onClick={() => navigate('/organization/plans')}
        >
          <Typography variant="body-small" className="inline-flex hover:text-primary items-center">
            <ArrowLeft className="mr-2 h-4 w-4 hover:text-primary" />
            Back to Plans
          </Typography>
        </Button>

        <div className="text-center mb-8">
          <Typography variant="h2" className="font-semibold text-gray-900">
            {plan.name} Plan
          </Typography>
        </div>

        <div className="pb-8 pt-8 px-8 bg-white box-shadow border rounded-lg shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <Typography variant="h3">Pricing</Typography>
                <div className="flex flex-wrap items-baseline gap-3">
                  <Typography variant="h1" className="mt-2">
                    {pricingBreakdown?.finalPrice !== undefined && pricingBreakdown?.finalPrice !== null
                      ? `${currencySymbol}${pricingBreakdown.finalPrice}`
                      : '-'}
                  </Typography>
                  {!plan?.isFree && (
                  <Typography variant="body" className="text-gray-500">
                    {validityLabel}
                  </Typography>
                  )}
                  {isYearly && (plan?.yearlyDiscountPercent ?? 0) > 0 && (
                    <div className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
                      Save {plan?.yearlyDiscountPercent}%
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4 pt-6">
                <div className="flex items-start gap-4 rounded-lg bg-muted/50 p-4">
                  <Users className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <Typography variant="body-small" className="font-semibold">
                      User Access
                    </Typography>
                    <Typography variant="small" className="text-gray-600">
                      {userAccessDisplay}
                    </Typography>
                  </div>
                </div>
                <div className="flex items-start gap-4 rounded-lg bg-muted/50 p-4">
                  <HardDrive className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <Typography variant="body-small" className="font-semibold">
                      Storage Capacity
                    </Typography>
                    <Typography variant="small" className="text-gray-600">
                      {plan.storageCapacityGB !== undefined ? `${plan.storageCapacityGB} GB total storage` : '-'}
                    </Typography>
                  </div>
                </div>
                <div className="flex items-start gap-4 rounded-lg bg-muted/50 p-4">
                  <HeadphonesIcon className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <Typography variant="body-small" className="font-semibold">
                      Customer Support
                    </Typography>
                    <Typography variant="small" className="text-gray-600">
                      {'-'}
                    </Typography>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <Typography variant="h3">Price Breakdown</Typography>
                <ul className="space-y-8 mt-6 bg-gray-50 p-4 rounded-lg">
                  <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">Subtotal</Typography>
                    <Typography variant="body">
                      {pricingBreakdown?.basePrice !== undefined && pricingBreakdown?.basePrice !== null
                        ? `${currencySymbol}${pricingBreakdown.basePrice}`
                        : '-'}
                    </Typography>
                  </li>
                  <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">GST ({plan?.gstPercent ?? 0}% )</Typography>
                    <Typography variant="body">
                      {plan?.gstPercent && pricingBreakdown?.gstAmount !== undefined && pricingBreakdown?.gstAmount !== null
                        ? `${currencySymbol}${pricingBreakdown.gstAmount}`
                        : '-'}
                    </Typography>
                  </li>
                  {/* <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">Tax</Typography>
                    <Typography variant="body">
                      {plan?.gstPercent !== undefined && plan?.gstPercent !== null
                        ? `${currencySymbol}${plan.gstPercent}`
                        : '-'}
                    </Typography>
                  </li> */}
                  {/* <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">Platform Fee</Typography>
                    <Typography variant="body">
                      {pricingBreakdown?.platformFee !== undefined && pricingBreakdown?.platformFee !== null
                        ? `${currencySymbol}${pricingBreakdown.platformFee}`
                        : '-'}
                    </Typography>
                  </li> */}
                  <li className="flex items-center justify-between text-md font-semibold">
                    <Typography variant="body-small">Total Amount</Typography>
                    <Typography variant="h3" className="text-primary">
                      {pricingBreakdown?.finalPrice !== undefined && pricingBreakdown?.finalPrice !== null
                        ? `${currencySymbol}${pricingBreakdown.finalPrice}`
                        : '-'}
                    </Typography>
                  </li>
                </ul>
              </div>

              <div className="pt-10">
                <Button
                  type="submit"
                  className="w-full bg-primary text-lg py-6"
                  onClick={handlePurchase}
                  disabled={isPurchasing}
                >
                  {isPurchasing ? 'Processing...' : 'Continue to Checkout'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BuyPlan;
