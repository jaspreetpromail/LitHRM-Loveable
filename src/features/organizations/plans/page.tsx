import { Typography } from "@/components/common/typography";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Paths } from "@/constants";
import { search } from "@/http/generic-api";
import { Check, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

interface Plan {
  id: string;
  name: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  yearlyDiscountPercent?: number;
  features: string[];
};

const Plans = () => {
  const navigate = useNavigate();
  const [isYearly, setIsYearly] = useState(false);
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const response = await search("/plans", {});
      if (response && response?.items) {
        setPlans(response?.items as Plan[])
      }
    } catch (error) {
      console.error("Failed to fetch plans:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const getDisplayedPrice = (plan: Plan) => {
    const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
    return typeof price === "number" ? `₹${price.toLocaleString('en-IN')}` : "--";
  };

  const billingLabel = isYearly ? "Billed yearly" : "Billed monthly";

  return (
    <div className="min-h-screen min-w-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="w-full flex items-end justify-end">
          <Button
            onClick={() => window.location.href = '/organization/signup'}>
            <LogOut className="mr-2 h-4 w-4" />
            logout
          </Button>
        </div>
        <div className="text-center mb-12 flex flex-col items-center">
          <Typography variant="h2" className="font-semibold text-gray-900 flex-1 text-center">
            Choose Your Plan
          </Typography>
          <Typography variant="body-small" className="mt-2 text-gray-500">
            Select the perfect plan for your needs
          </Typography>

          <div className="mt-8 w-full flex justify-center">
            <Tabs
              value={isYearly ? "yearly" : "monthly"}
              onValueChange={(value) => setIsYearly(value === "yearly")}
              className="w-auto"
            >
              <TabsList className="flex rounded-full bg-gray-100 p-1 shadow-sm">
                <TabsTrigger
                  value="monthly"
                  className="rounded-full px-6 py-2 text-sm text-gray-600 data-[state=active]:bg-white data-[state=active]:text-primary"
                >
                  Monthly Plans
                </TabsTrigger>
                <TabsTrigger
                  value="yearly"
                  className="rounded-full px-6 py-2 text-sm text-gray-600 data-[state=active]:bg-white data-[state=active]:text-primary"
                >
                  Yearly Plans
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {plans?.map((plan) => (
            <div
              key={plan.id}
              className="relative rounded-2xl border-2 text-left transition-all hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-[#f55734] focus:ring-offset-2 border-gray-100 bg-white shadow-lg"
              onClick={() => {
                console.log(`Selected plan: ${plan.id}`);
              }}
            >
              <div className="p-6 flex h-full flex-col">
                <div className="mb-6">
                  <Typography variant="h4" className="font-bold text-gray-900">
                    {plan.name}
                  </Typography>
                  <div className="mt-2 space-y-2">
                    <Typography
                      variant="h2"
                      className="text-3xl font-bold text-gray-900"
                    >
                      {getDisplayedPrice(plan)}
                    </Typography>
                    <Typography
                      variant="body-small"
                      className="text-sm text-gray-500"
                    >
                      {billingLabel}
                    </Typography>
                  </div>
                </div>

                <div className="space-y-3 flex-1">
                  {(plan.features ?? []).map((feature, index) => (
                    <div key={index} className="flex items-start">
                      <Check className="h-5 w-5 flex-shrink-0 text-green-500 mr-2 mt-0.5" />
                      <Typography variant="body-small" className="text-gray-700">
                        {feature}
                      </Typography>
                    </div>
                  ))}
                </div>
                <Button
                  onClick={() => {
                    setLoadingPlanId(plan.id);
                    const planDetailsPath = Paths.PLAN_DETAILS.replace(':id', plan.id);
                    navigate(planDetailsPath, {
                      state: { billing: isYearly ? 'yearly' : 'monthly' },
                    });
                  }}
                  disabled={loadingPlanId === plan.id}
                  className="mt-4 w-full rounded-lg px-4 py-4 text-center text-sm font-medium bg-gray-100 text-gray-700 hover:bg-primary hover:text-white"
                >
                  {loadingPlanId === plan.id ? (
                    <>
                      Processing...
                    </>
                  ) : (
                    'Choose Plan'
                  )}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Trial Card */}
        {/* {!isYearly && (
          <div className="mb-12 bg-white mt-8 rounded-2xl border box-shadow shadow-sm border-gray-100 overflow-hidden">
            <div className="p-6 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div className="mb-6 md:mb-0">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-12 w-12 rounded-full bg-orange-100 flex items-center justify-center">
                      <GiftIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="ml-4">
                      <Typography
                        variant="h4"
                        className="font-medium text-gray-900"
                      >
                        Free Trial
                      </Typography>
                      <p className="mt-1 text-sm text-gray-500">
                        No credit card required. Cancel anytime.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  <Button
                    type="button"
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-primary hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                  >
                    Start 14-day free trial
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )} */}
      </div>
    </div>
  );
};

export default Plans;
