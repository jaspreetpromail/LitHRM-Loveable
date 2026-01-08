import { IOrganizationPlan } from '@/types/plans';

export interface ITransactionMetadata {
  razorpaySignature: string;
}

export interface ITransaction {
  id: string;
  organization: string;
  subscription: string;
  paymentBy: string;
  type: string;
  amount: number;
  currency: string;
  status: string;
  paymentId: string;
  metadata: ITransactionMetadata;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ITransaction {
  isSuccess: boolean;
  items: ITransaction[];
  total: number;
  pageSize: number;
  pageNo: number;
}



export interface IBillingDetail {
  summary: BillingSummary;
  subscriptions: Subscription[];
}

export interface ICancelSubscriptionPayload {
  reason?: string;
}

export interface ICancelSubscription {
  message?: string;
  success?: boolean;
}

export interface IPauseSubscriptionPayload {
  resumeDate?: string;
}

export interface IPauseSubscription {
  message?: string;
  success?: boolean;
  pausedUntil?: string;
}

export interface IReactivateSubscriptionPayload {}

export interface IReactivateSubscription {
  message?: string;
  success?: boolean;
}

export interface BillingSummary {
  totalSpentThisYear: number;
  invoicesThisYear: number;
  pendingInvoices: number;
  nextPaymentAmount: number;
  nextPaymentDue: string; 
  activeSubscriptions: number;
  paymentStatusText: string;
}

export interface Subscription {
  id: string;
  name: string;
  status: "active" | "inactive" | "cancelled";
  expiresOn: string;
  amount: number;
  interval: "month" | "year";
  users: number;
  cancelledOn: string | null;
  planDetail?: IOrganizationPlan | null;
}

export interface IBilling {
  email: string;
  companyName: string;
  phoneNumber: string;
  address: string;
  fullName: string;
  city: string;
  state: string;
}

