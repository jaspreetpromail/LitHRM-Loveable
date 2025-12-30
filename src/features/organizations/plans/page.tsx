import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Paths } from '@/constants';
import { useRouteNavigator } from '@/hooks';
import { create, get, search } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { User } from '@/types/employee';
import { IOrganizationPlan } from '@/types/plans';
import { ISubscription, PlanPurchaseRequest } from '@/types/subscription';
import { Check, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

const Plans = () => {
  const { goToRouteWithQueryParams, goToRoute } = useRouteNavigator();
  const { user } = useAuthStore();
  const [validity, setValidity] = useState<'monthly' | 'yearly'>('monthly');
  const [plans, setPlans] = useState<IOrganizationPlan[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [activePlanId, setActivePlanId] = useState<string | null>(null);
  const store = useAuthStore();
  const { reset } = useUserPermissionsStore();
  const [isPurchasing, setIsPurchasing] = useState<boolean>(false);
  const filteredPlans = plans.filter((plan) => (plan?.type ?? '').toLowerCase() === validity);


  const fetchPlans = async () => {
    setLoading(true);
    try {
      const response = await search<IOrganizationPlan[]>('/plans', {
        query: { organization: user?.organization?.id },
      });

      if (response?.items) setPlans(response.items as unknown as IOrganizationPlan[]);

    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchActivePlan = async () => {
    if (!user?.organization?.id) return;
    try {
      const response = await get<IOrganizationPlan | IOrganizationPlan[]>(`/plans/get/activePlans/${user.organization.id}`);
      const activePlan = Array.isArray(response) ? response[0] : response;
      setActivePlanId(activePlan?.id ?? null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
      setActivePlanId(null);
    }
  };

 const fetchSubscriptions = async (selectedPlan: IOrganizationPlan) => {
  if (!user?.organization?.id) {
    return;
  }
  setIsPurchasing(true);
  try {
    await create<PlanPurchaseRequest, ISubscription>('subscriptions/purchase', {
      organizationId: user.organization.id,
      planId: selectedPlan.id,
      billingPeriod: validity,
    });
    goToRoute(Paths.LOGIN, true);
  } catch (error) {
    toast.error(error instanceof Error ? error.message : String(error));
  } finally {
    setIsPurchasing(false);
  }
};

  const logout = async () => {
    try {
      setLoading(true);
      await create<any, User>('auths/logout', {});
      store.logout();
      reset();
      goToRoute(Paths.LOGIN, true)

    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
    fetchActivePlan();
  }, [user?.organization?.id]);

  return (
    <div className="min-h-screen min-w-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="w-full flex items-end justify-end">
          <Button onClick={logout} disabled={loading}>
            <LogOut className="mr-2 h-4 w-4" />
            {loading ? 'Logging out...' : 'Logout'}
          </Button>
        </div>

        <div className="text-center mb-12 flex flex-col items-center">
          <Typography variant="h2" className="font-semibold text-gray-900">
            Choose Your Plan
          </Typography>
          <Typography variant="body-small" className="mt-2 text-gray-500">
            Select the perfect plan for your needs
          </Typography>

          <div className="mt-8 flex justify-center">
            <Tabs value={validity} onValueChange={(v) => setValidity(v as 'monthly' | 'yearly')} className="w-auto">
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

        {loading ? (
          <div className="flex justify-center items-center h-96">
            <Loader />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPlans.length === 0 ? (
              <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 p-8 text-center text-gray-500">
                <Typography variant="body">No {validity} plans available.</Typography>
              </div>
            ) : (
              filteredPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="relative rounded-2xl border-2 transition-all hover:shadow-2xl border-gray-100 bg-white shadow-lg"
                >
                  <div className="p-6 flex h-full flex-col">
                    <div className="mb-6">
                      <Typography variant="h4" className="font-bold text-gray-900">
                        {plan.name}
                      </Typography>

                      <div className="mt-2 space-y-2">
                        <Typography variant="h2" className="text-3xl font-bold text-gray-900">
                          {plan?.currencyDetail?.currencySymbol}
                          {plan?.price || '--'}
                        </Typography>
                        {!plan.isFree && (
                          <Typography variant="body-small" className="text-sm text-gray-500">
                            {plan?.type || '--'}
                          </Typography>
                        )}
                      </div>
                    </div>

                    {/* Features */}
                    <div className="space-y-3 flex-1">
                      {(plan.features ?? []).map((feature: string, index: number) => (
                        <div key={index} className="flex items-start">
                          <Check className="h-5 w-5 flex-shrink-0 text-green-500 mr-2 mt-0.5" />
                          <Typography variant="body-small" className="text-gray-700">
                            {feature}
                          </Typography>
                        </div>
                      ))}
                    </div>

                    <LoadingButton
                      isLoading={!activePlanId && loading}
                      disabled={activePlanId === plan.id}
                      className={`mt-4 w-full rounded-lg px-4 py-4 text-center text-sm font-medium ${
                        activePlanId === plan.id
                          ? 'bg-green-500 text-white cursor-not-allowed'
                          : 'bg-gray-100 text-gray-700 hover:bg-primary hover:text-white'
                      }`}
                      onClick={async () => {
                        if (activePlanId === plan.id) {
                          return;
                        }
                        if (plan.isFree) {
                          await fetchSubscriptions(plan);
                          return;
                        }
                        const route = Paths.BUY_PLAN.replace(':id', plan.id);
                        goToRouteWithQueryParams(route, { validity });
                      }}
                    >
                      {activePlanId === plan.id ? 'Active Plan' : 'Choose Plan'}
                    </LoadingButton>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Plans
