import { Typography } from "@/components/common/typography";
import { Button } from "@/components/ui/button";
import { Constants } from "@/constants";
import { create, getById } from "@/http/generic-api";
import axios from "axios";
import { ArrowLeft, HardDrive, HeadphonesIcon, SaveIcon, Shield, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useLocation, useNavigate, useParams } from "react-router-dom";

type Plan = {
  id: string;
  name: string;
  description?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  yearlyDiscountPercent?: number;
  employeeCount?: number;
  period?: string;
  razorpayPlanId?: string;
  interval?: number;
  userAccess?: {
    isUnlimited?: boolean;
    maxUsers?: number;
  };
  storage?: {
    capacityGB?: number;
    planSummarySpaceGB?: number;
  };
  support?: {
    supportType?: string;
    responseTime?: string;
  };
  savings?: {
    yearlySavings?: number;
  };
  priceBreakdown?: {
    subtotal?: number;
    gstPercent?: number;
    tax?: number;
    platformFee?: number;
    totalAmount?: number;
  };
  additionalBenefits?: {
    title?: string;
    description?: string;
    _id?: string;
  }[];
  features?: string[];
};

interface PlanPurchaseRequest {
  organizationId: string;
  planId: string;
  paymentMethod: string;
}

interface PlanPurchaseResponse {
  shortUrl?: string;
  subscriptionId?: string;
}

interface VerifyPaymentRequest {
  razorpayPaymentId: string;
  razorpaySubscriptionId: string;
  razorpaySignature: string;
  organizationId: string;

}

interface VerifyPaymentResponse {
 status: string;
 isSuccess: boolean;
 message?: string;
 data?: unknown;
}

interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}

const PlansDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const billingState = (location.state as { billing?: "monthly" | "yearly" } | undefined)?.billing;
  const billing = billingState === "yearly" ? "yearly" : "monthly";
  const planId = id ?? "";

  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const navigate = useNavigate();

  const fetchPlan = async () => {
    if (!planId) return;
    setLoading(true);
    try {
      const data = await getById("/plans", planId);
      setPlan(data as Plan);
    } catch (error) {
      console.error("Failed to fetch plan by id:", error);
      setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, [planId]);

  const currencyFormatter = useMemo(() => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }, []);

  const formatCurrency = (value?: number) => {
    if (value === undefined || value === null) {
      return "-";
    }
    return currencyFormatter.format(value);
  };

  const currentPrice = billing === "yearly" ? plan?.yearlyPrice : plan?.monthlyPrice;
  const billingLabel = billing === "yearly" ? "per year" : "per month";
  const yearlyDiscount = plan?.yearlyDiscountPercent;
  const yearlySavings = plan?.savings?.yearlySavings;

  const maxUsers = plan?.userAccess?.maxUsers ?? plan?.employeeCount;
  const userAccessDisplay = maxUsers ? `Up to ${maxUsers} users` : "-";



  const handlePurchase = async () => {
    if (!planId) {
      toast.error("Missing plan selection. Please go back and choose a plan again.");
      return;
    }

    const organizationId = sessionStorage.getItem("organizationId");
    if (!organizationId) {
      console.log('Missing organizationId');
      toast.error("Missing organization details. Please restart the signup process.");
      return;
    }

    console.log('Initiating purchase with:', { planId, organizationId });
    setIsPurchasing(true);

    try {
      const response = await create<PlanPurchaseRequest, PlanPurchaseResponse>("/plans/purchase", {
        organizationId,
        planId,
        paymentMethod: "card",
      });
      const subscriptionId = response.subscriptionId;

      const options = {
        key: Constants.RAZORPAY_KEY_ID,
        subscription_id: subscriptionId,
        name: "LITCODE",
        description: "Monthly Subscription",
        handler: async function (response: PaymentResponse) {
          console.log("Razorpay handler response", response);

          try {
            const verify = await create<VerifyPaymentRequest, string>("/subscriptions/verifyPayment", {
              organizationId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySubscriptionId: response.razorpay_subscription_id,
              razorpaySignature: response.razorpay_signature,
            });

            console.log("verify", verify);

            if (verify?.includes("verified")) {
              window.location.href = "/";
            } 
            else if (verify?.includes("failed")) {
              // window.location.href = "/organization/plans";
            }   
          } catch (error) {
            console.log("payment verify api error", error);
            // window.location.href = "/organization/plans";
          } 
        },
        modal: {
          ondismiss: function () {
            window.location.href = "/organization/plans";
          },
        },
        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error: any) {
      console.error("Failed to initiate plan purchase:", error);
    } finally {
      setIsPurchasing(false);
    }
  };

  console.log('planId:', planId);

  if (!planId) {
    return (
      <div className="min-h-screen bg-background p-8 flex items-center justify-center">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Typography variant="h2">Plan not found</Typography>
          <Typography variant="body-small">
            We couldn&apos;t locate the plan you&apos;re looking for. Please go back and select a plan to view its details.
          </Typography>
          <Button onClick={() => navigate("/organization/plans")}>Back to Plans</Button>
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
            We couldn&apos;t locate the plan you&apos;re looking for. Please go back and select a plan to view its details.
          </Typography>
          <Button onClick={() => navigate("/organization/plans")}>Back to Plans</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="mx-auto max-w-5xl space-y-6 animate-fade-in">
        <Button
          className="mb-4 w-fit bg-white hover:bg-gray-50 text-black"
          onClick={() => navigate("/organization/plans")}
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
          <Typography variant="body-small" className="mt-2 text-gray-500">
            {plan.description}
          </Typography>
        </div>

        <div className="pb-8 pt-8 px-8 bg-white box-shadow border rounded-lg shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            <div className="space-y-6">
              <div>
                <Typography variant="h3">Pricing</Typography>
                <div className="flex flex-wrap items-baseline gap-3">
                  <Typography variant="h1" className="mt-2">
                    {formatCurrency(currentPrice)}
                  </Typography>
                  <Typography variant="body" className="text-gray-500">
                    {billingLabel}
                  </Typography>
                  {billing === "yearly" && yearlyDiscount ? (
                    <div className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
                      Save {yearlyDiscount}%
                    </div>
                  ) : null}
                </div>
                {billing === "yearly" && yearlySavings ? (
                  <Typography variant="small" className="mt-2 text-green-600">
                    You save {formatCurrency(yearlySavings)} with annual billing.
                  </Typography>
                ) : null}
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
                      {plan.storage?.capacityGB !== undefined
                        ? `${plan.storage.capacityGB} GB total storage`
                        : "-"}
                    </Typography>
                    {plan.storage?.planSummarySpaceGB !== undefined ? (
                      <Typography variant="small" className="text-gray-500">
                        {plan.storage.planSummarySpaceGB} GB plan summary space
                      </Typography>
                    ) : null}
                  </div>
                </div>
                <div className="flex items-start gap-4 rounded-lg bg-muted/50 p-4">
                  <HeadphonesIcon className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <Typography variant="body-small" className="font-semibold">
                      Customer Support
                    </Typography>
                    <Typography variant="small" className="text-gray-600">
                      {plan.support?.supportType || "-"}
                    </Typography>
                    {plan.support?.responseTime ? (
                      <Typography variant="small" className="text-gray-500">
                        {plan.support.responseTime} response
                      </Typography>
                    ) : null}
                  </div>
                </div>
                <div className="flex items-start gap-4 rounded-lg bg-muted/50 p-4">
                  <SaveIcon className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <Typography variant="body-small" className="font-semibold">
                      Savings
                    </Typography>
                    <Typography variant="small" className="text-gray-600">
                      {yearlySavings ? `${formatCurrency(yearlySavings)} yearly savings` : "-"}
                    </Typography>
                  </div>
                </div>
              </div>

            </div>

            <div className="space-y-8">
              <div>
                <Typography variant="h3">Price Breakdown</Typography>
                <ul className="space-y-4 mt-6 bg-gray-50 p-4 rounded-lg">
                  <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">Subtotal</Typography>
                    <Typography variant="body">{formatCurrency(plan.priceBreakdown?.subtotal)}</Typography>
                  </li>
                  <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">
                      GST ({plan.priceBreakdown?.gstPercent ?? 0}% )
                    </Typography>
                    <Typography variant="body">
                      {plan.priceBreakdown?.subtotal && plan.priceBreakdown?.gstPercent
                        ? formatCurrency(
                          (plan.priceBreakdown.subtotal * plan.priceBreakdown.gstPercent) / 100
                        )
                        : "-"}
                    </Typography>
                  </li>
                  <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">Tax</Typography>
                    <Typography variant="body">{formatCurrency(plan.priceBreakdown?.tax)}</Typography>
                  </li>
                  <li className="flex justify-between border-b pb-3 text-gray-600">
                    <Typography variant="body">Platform Fee</Typography>
                    <Typography variant="body">{formatCurrency(plan.priceBreakdown?.platformFee)}</Typography>
                  </li>
                  <li className="flex items-center justify-between text-md font-semibold">
                    <Typography variant="body-small">Total Amount</Typography>
                    <Typography variant="h3" className="text-primary">
                      {formatCurrency(plan.priceBreakdown?.totalAmount)}
                    </Typography>
                  </li>
                </ul>
              </div>

              <div className="pt-16">
                <Button
                  type="submit"
                  className="w-full bg-primary text-lg py-6"
                  onClick={handlePurchase}
                  disabled={isPurchasing}
                >
                  {isPurchasing ? "Processing..." : "Continue to Checkout"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* <div className="p-6 bg-white box-shadow border rounded-lg shadow-lg">
          <Typography variant="h5">Plan Summary</Typography>
          <div className="flex flex-wrap items-center justify-around gap-4 mt-4">
            <div className="grid px-6 py-3 gap-1 items-center justify-center box-shadow rounded-md shadow">
              <Typography variant="table">Billing Cycle</Typography>
              <Typography variant="small" className="font-semibold text-gray-900">
                {billingLabel}
              </Typography>
            </div>
            <div className="grid px-6 py-3 gap-1 items-center justify-center box-shadow rounded-md shadow">
              <Typography variant="table">Total Users</Typography>
              <Typography variant="small" className="font-semibold text-gray-900">
                {userAccessDisplay}
              </Typography>
            </div>
            <div className="grid px-6 py-3 gap-1 items-center justify-center box-shadow rounded-md shadow">
              <Typography variant="table">Storage Space</Typography>
              <Typography variant="body-small" className="font-semibold text-gray-900">
                {plan.storage?.capacityGB !== undefined
                  ? `${plan.storage.capacityGB} GB`
                  : "-"}
              </Typography>
            </div>
            <div className="grid px-6 py-3 gap-1 items-center justify-center box-shadow rounded-md shadow">
              <Typography variant="table">Support Type</Typography>
              <Typography variant="body-small" className="font-semibold text-gray-900">
                {plan.support?.supportType || "-"}
              </Typography>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default PlansDetail;
