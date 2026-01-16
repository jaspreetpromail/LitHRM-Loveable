import Loader from '@/components/common/loaders/loader';
import LoadingButton from '@/components/common/loading-button';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/cards';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Paths } from '@/constants';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { get, search, update } from '@/http/generic-api';
import { useDialogStore, usePaymentStore } from '@/stores';
import {
  IBilling,
  IBillingDetail,
  IReactivateSubscription,
  IReactivateSubscriptionPayload,
  ITransaction,
} from '@/types/transaction';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import {
  Building2,
  CalendarIcon,
  CheckCircle2,
  CreditCard,
  FileText,
  MailIcon,
  MapPin,
  PhoneIcon,
  UserIcon
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import CancelSubscription from './cancel-subscription';
import PauseSubscription from './pause-subscription';
import z from 'zod';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPinIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Pencil } from 'lucide-react';
import { IBillingInformation, IEmployee } from '@/types/employee';

type BillingFormValues = {
  companyName: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
};

const Schema = z.object({
  email: z.string().email('Invalid email address'),
  companyName: z.string().min(1, 'Company name is required'),
  phoneNumber: z.string().min(10, 'Phone number must be at least 10 digits'),
  address: z.string().min(1, 'Address is required'),
  fullName: z.string().min(1, 'Full name is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
});

export type BillingSchemaFrom = z.TypeOf<typeof Schema>;

const PaymentMethodTab = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [billingDetail, setBillingDetails] = useState<IBillingDetail | null>(null);
  const { onDialogChange, dialogs } = useDialogStore();
  const [reactivateId, setReactivateId] = useState<string | null>(null);
  const { filters, setEntities, entities, pageNo, pageSize } = usePaymentStore();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myProfile, setMyProfile] = useState<IEmployee | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const billing = myProfile?.billingInformation;


  const form = useForm<BillingFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      email: '',
      companyName: '',
      phoneNumber: '',
      address: '',
      fullName: '',
      city: '',
      state: '',
    }
  });

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<ITransaction>('/transactions', { pageNo, pageSize, query: { ...filters } });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      const response = await get<IBillingDetail>('subscriptions/get/details');
      setBillingDetails(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleReactivate = async (subscriptionId?: string) => {
    if (!subscriptionId || reactivateId === subscriptionId) {
      toast.error('No subscription found');
      return;
    }

    try {
      setLoading(true);
      setReactivateId(subscriptionId);
      await update<IReactivateSubscriptionPayload, IReactivateSubscription>(
        'subscriptions/reactivate',
        subscriptionId,
        {},
      );
      toast.success('Subscription reactivated successfully');
      fetchSubscriptions();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setReactivateId(null);
      setLoading(false);
    }
  };


  const fetchProfile = async () => {
    try {
      const response = await get<IEmployee>('profiles/me');
      setMyProfile(response);
      if (response?.billingInformation) {
        form.reset(response.billingInformation);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch profile');
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchSubscriptions();
  }, []);

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize]);

  const onSubmit: SubmitHandler<BillingSchemaFrom> = async (values) => {
    try {
      setIsSubmitting(true);

      const payload = {
        ...values,
      };

      await update<IBillingInformation, IEmployee>('profiles/billing', myProfile!.id!, payload);
      setMyProfile((prv) => ({
        ...prv,
        billingInformation: {
          ...prv?.billingInformation,
          ...payload
        }
      }) as IEmployee);
      toast.success('Billing information updated successfully');
      setIsEditing(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update billing information');
    } finally {
      setIsSubmitting(false);
    }
  };


  const formatCurrency = (amount?: number | null) =>
    typeof amount === 'number' ? `₹${amount.toLocaleString('en-IN')}` : '--';

  const summaryCards = useMemo(
    () => [
      {
        title: 'Total Spent (This Year)',
        value: formatCurrency(billingDetail?.summary?.totalSpentThisYear),
        change: 'Year-to-date total',
        Icon: CreditCard,
      },
      {
        title: 'Invoices This Year',
        value: billingDetail?.summary?.invoicesThisYear ?? '--',
        change: `${billingDetail?.summary?.pendingInvoices ?? 0} pending`,
        Icon: FileText,
      },
      {
        title: 'Next Payment',
        value: formatCurrency(billingDetail?.summary?.nextPaymentAmount),
        change: billingDetail?.summary?.nextPaymentDue
          ? `Due ${dateUtil(billingDetail?.summary.nextPaymentDue).format('dd MMM yyyy')}`
          : 'No upcoming payment',
        Icon: CalendarIcon,
      },
      {
        title: 'Active Subscriptions',
        value: billingDetail?.summary?.activeSubscriptions ?? '--',
        change: billingDetail?.summary?.paymentStatusText ?? 'Status unavailable',
        Icon: CheckCircle2,
      },
    ],
    [billingDetail?.summary],
  );

  const getSummaryIconStyle = (index: number) => {
    switch (index) {
      case 0:
        return { bg: '#eef2ff', color: '#554de9ff' };
      case 1:
        return { bg: '#fff4e5', color: '#fb8029ff' };
      case 2:
        return { bg: '#ecfdf5', color: '#1ebc45ff' };
      case 3:
        return { bg: '#e0f2fe', color: '#0b93d2ff' };
      default:
        return { bg: '#f4f4f5', color: '#6b7280' };
    }
  };

  const billingFields = [
    {
      name: 'companyName' as const,
      label: 'Company Name',
      icon: Building2,
      type: 'text' as const
    },
    {
      name: 'email' as const,
      label: 'Billing Email',
      icon: MailIcon,
      type: 'email' as const
    },
    {
      name: 'fullName' as const,
      label: 'Full Name',
      icon: UserIcon,
      type: 'text' as const
    },
    {
      name: 'phoneNumber' as const,
      label: 'Phone no.',
      icon: PhoneIcon,
      type: 'tel' as const
    },
    {
      name: 'address' as const,
      label: 'Address',
      icon: MapPinIcon,
      type: 'text' as const
    },
    {
      name: 'city' as const,
      label: 'City',
      icon: MapPin,
      type: 'text' as const
    },
    {
      name: 'state' as const,
      label: 'State',
      icon: MapPin,
      type: 'text' as const
    },
  ];


  return (
    <div>
      <div className="mb-6">
        <Typography variant="h5" className="mt-4 font-medium">
          Payment Method
        </Typography>
        <Typography variant="body-small" className="text-muted-foreground">
          Manage your subscriptions, payments, and billing information.
        </Typography>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 mb-6">
        {summaryCards.map(({ Icon, ...item }, index) => {
          const { bg, color } = getSummaryIconStyle(index);
          return (
            <Card key={index} className="bg-card mt-2">
              <div
                className="h-8 w-8 p-1.5 ml-6 mt-4 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: bg }}
              >
                <Icon className="h-5 w-5" style={{ color }} />
              </div>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm text-gray-500">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{item.value}</div>
                <Typography variant="table" className="text-muted-foreground">
                  {item.change}
                </Typography>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <div className="flex flex-cols md:flex-row items-center justify-between">
        <Typography variant="body" className="font-semibold mb-3">
          Subscriptions for your team: Personal
        </Typography>
        <LoadingButton
          isLoading={loading}
          className="mb-2"
          onClick={async () => {
            navigate(Paths.ORGANIZATION_PLANS);
          }}
        >
          upgrade plan
        </LoadingButton>
      </div>
      {/* Subscription Cards */}
      {!billingDetail?.subscriptions?.length && !loading ? (
        <EntitiesNotFound name="Subscriptions" />
      ) : (
        billingDetail?.subscriptions?.map((subscription, index) => {
          const normalizedStatus = subscription.status?.toLowerCase();
          const statusVariant =
            normalizedStatus === 'active' ? 'green' : normalizedStatus === 'paused' ? 'yellow' : 'red';
          const isFreePlan = subscription?.planDetail?.isFree ?? subscription?.amount === 0;
          return (
            <Card key={`${subscription.name}-${index}`} className="mb-6 relative">
              {normalizedStatus !== 'cancelled' && !isFreePlan && (
                <div className="absolute right-4 top-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <img src="/images/options.svg" className="w-4 h-4" alt="menu" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDialogChange('cancel-subscription', true, { id: subscription?.id });
                        }}
                      >
                        Cancel Subscription
                      </DropdownMenuItem>
                      {/* <DropdownMenuItem
                        className="text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDialogChange('pause-subscription', true, { id: subscription?.id });
                        }}
                      >
                        Pause
                      </DropdownMenuItem> */}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
              <div>
                <div className="flex">
                  <div className="bg-primary/10 m-4 h-12 w-12 rounded-lg flex items-center justify-center">
                    <img src="/images/crown.svg" className="h-8 w-8 text-primary" alt={subscription.name} />
                  </div>
                  <CardContent className="grid space-y-4 p-4">
                    <div className="flex gap-2 items-center">
                      <Typography variant="body" className="font-medium">
                        {subscription.name}
                      </Typography>
                      <Typography
                        variant="table"
                        className={`font-semibold px-4 py-1 rounded-full ${statusVariant === 'green'
                          ? 'text-green-500 bg-green-50'
                          : statusVariant === 'yellow'
                            ? 'text-yellow-600 bg-yellow-50'
                            : 'text-red-500 bg-red-50'
                          }`}
                      >
                        {subscription?.status}
                      </Typography>
                    </div>
                    {!isFreePlan && (
                      <>
                        <div className="flex gap-2 items-center">
                          <CalendarIcon className="h-4 w-4 text-gray-500" />
                          <Typography variant="table" className="text-muted-foreground">
                            Expires on {subscription?.expiresOn}
                          </Typography>
                        </div>
                        <div className="flex gap-2 items-center">
                          <CreditCard className="h-4 w-4 text-gray-500" />
                          <Typography variant="table" className="text-muted-foreground">
                            {`${formatCurrency(subscription.amount)} / ${subscription.interval === 'year' ? 'year' : 'month'}`}
                          </Typography>
                        </div>
                      </>
                    )}
                    {subscription.users && (
                      <div className="flex gap-2 items-center">
                        <UserIcon className="h-4 w-4 text-gray-500" />
                        <Typography variant="table" className="text-muted-foreground">
                          {`${subscription.users} ${subscription.users === 1 ? 'user' : 'users'}`}
                        </Typography>
                      </div>
                    )}
                  </CardContent>
                </div>
                {normalizedStatus === 'paused' && (
                  <LoadingButton
                    className="border mx-4 mb-4 transition-colors"
                    onClick={() => handleReactivate(subscription?.id)}
                    isLoading={loading && reactivateId === subscription?.id}
                  >
                    Reactivate
                  </LoadingButton>
                )}
              </div>
            </Card>
          );
        })
      )}

      {/* Payment Methods */}
      <div className="grid gap-6 md:grid-cols-1 xl:grid-cols-2 mb-6">
        <Card>
          <div className="flex justify-between items-center">
            <Typography variant="body" className="font-semibold p-4 pt-4">
              Paymont methods for your team: personal
            </Typography>
            <LoadingButton className="text-black bg-gray-100 border mx-6 mb-4 mt-4">+ Add Method</LoadingButton>
          </div>
          <CardContent className="space-y-4 py-0">
            <div className="rounded-lg border p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <CreditCard className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <Typography variant="body-small" className="">
                      VISA .... 4242
                    </Typography>
                    <Typography variant="table">Expires 12/2025</Typography>
                  </div>
                </div>
                <div className="flex gap-1 bg-green-50 h-6 w-24 p-1 rounded-full justify-center items-center">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <Typography variant="table" className="text-green-500 py-1 font-semibold rounded-full">
                    Default
                  </Typography>
                </div>
                <Typography variant="table" className="text-primary py-1 cursor-pointer hover:underline">
                  Edit
                </Typography>
              </div>
            </div>
            {/* Second Payment Method */}
            <div className="rounded-lg border p-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-4">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <CreditCard className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <Typography variant="body-small">Mastercard .... 5555</Typography>
                    <Typography variant="table">Expires 02/2026</Typography>
                  </div>
                </div>
                <Typography variant="table" className="text-gray-500 py-1 cursor-pointer hover:underline">
                  Set Default
                </Typography>
                <Typography variant="table" className="text-primary py-1 cursor-pointer hover:underline">
                  Edit
                </Typography>
              </div>
            </div>
            <div className="pb-4">
              <Typography variant="table" className="leading-relaxed">
                Your payment methods are securely stored and encrypted. They will be used for subscription renewals and
                purchases.
              </Typography>
            </div>
          </CardContent>
        </Card>

        {/* Billing Details */}

        <Card>
          <div className="flex justify-between items-center m-1">
            <Typography variant="body" className="font-semibold p-4">
              Billing details
            </Typography>
            <div className="flex items-center gap-2">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                  Edit details
                </button>
              ) : (
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="flex gap-2 bg-white p-2 rounded-xl"
                >
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-primary text-white px-3 py-1 rounded hover:bg-primary/90 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                        </svg>
                        Saving...
                      </span>
                    ) : (
                      'Save'
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      form.reset();
                      setIsEditing(false);
                    }}
                    className="bg-gray-200 text-gray-700 hover:bg-gray-300 px-3 py-1 rounded"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          </div>

          <CardContent className="space-y-4">
            {billingFields.map(({ name, label, icon: Icon, type = 'text' }) => (
              <div key={name} className="flex gap-3">
                {Icon ? (
                  <Icon className="text-gray-500 h-5 w-5 mt-1 flex-shrink-0" />
                ) : (
                  <div className="w-5" />
                )}
                <div className="grid w-full">
                  <Typography variant="body-small" className="text-gray-500">
                    {label}
                  </Typography>
                  {isEditing ? (
                    <Controller
                      name={name}
                      control={form.control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type={type}
                          className="border rounded-md px-2 py-1 h-8 text-sm w-full"
                        />
                      )}
                    />
                  ) : (
                    <Typography variant="table" className="text-gray-900">
                      {billing?.[name] || '--'}
                    </Typography>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>


      {/* Recent Payment History */}

      <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
        <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
          <TableHead>
            <TableRow className="text-xs border-b h-12">
              <TableHeader className="pl-8 min-w-40">Description</TableHeader>
              <TableHeader className="min-w-20">Created On</TableHeader>
              <TableHeader className="min-w-32">Status</TableHeader>
              <TableHeader className="min-w-32">Total Payable</TableHeader>
              <TableHeader className="min-w-32 flex justify-end pr-8">Actions</TableHeader>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableData colSpan={5}>
                  <div className="h-96 flex justify-center items-center">
                    <Loader />
                  </div>
                </TableData>
              </TableRow>
            ) : (
              entities?.map((payment) => {
                return (
                  <TableRow key={payment.id} className="hover:bg-[#F2F2F2]">
                    <TableData className="pl-8 text-[#4A4949] text-xs capitalize flex items-center">
                      <div className="bg-primary/10 m-4 h-9 w-9 rounded-lg flex items-center justify-center">
                        <img src="/images/crown.svg" className="h-5 w-5 text-primary" />
                      </div>
                      {payment.type}
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">
                      {dateUtil(payment?.createdAt).format('dd MMM yyyy')}
                    </TableData>

                    <TableData className="text-[#4A4949] text-xs">
                      <Badge
                        className={
                          payment.status === 'Pending'
                            ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-500'
                            : 'bg-green-100 hover:bg-green-200 text-green-500'
                        }
                      >
                        {payment.status}
                      </Badge>
                    </TableData>
                    <TableData className="text-[#4A4949] text-xs">{payment.amount}</TableData>
                    <TableData className="text-[#4A4949] text-xs  justify-end flex items-end pr-4">
                      <Button variant="ghost" size="sm" className="hover:underline text-primary">
                        <FileText className="mr-2 h-4 w-4 text-primary" />
                        View invoice
                      </Button>
                    </TableData>
                  </TableRow>
                );
              })
            )}

            {/* {entities.length === 0 && !loading && (
              <TableRow>
                <TableData colSpan={5}>
                  <EntitiesNotFound name="Payment Methods" />
                </TableData>
              </TableRow>
            )} */}
          </TableBody>
        </Table>
      </div>
      {dialogs['cancel-subscription'] && (
        <CancelSubscription refetch={fetchSubscriptions} dialogKey="cancel-subscription" />
      )}
      {dialogs['pause-subscription'] && (
        <PauseSubscription refetch={fetchSubscriptions} dialogKey="pause-subscription" />
      )}
    </div>
  );
};

export default PaymentMethodTab;
