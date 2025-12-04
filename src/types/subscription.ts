
export interface ISubscription {
    id: string;
    organization: string;
    user?: string;
    razorpayCustomerId?: string;
    razorpaySubscriptionId?: string;
    razorpayInvoiceId?: string;
    plan?: string;
    startDate?: Date;
    currentPeriodStart?: Date;
    currentPeriodEnd?: Date;
    nextBillingDate?: Date;
    status:
    | "created"
    | "authenticated"
    | "active"
    | "pending"
    | "halted"
    | "cancelled"
    | "completed";
    billingCycle?: string;
    amount?: number;
    currency?: string;
    remainingCount?: number;
    paidCount?: number;
    totalCount?: number;
    expireBy?: Date;
    hasScheduledChanges?: boolean;
    chargeAt?: Date;
    notes?: Record<string, any>;
    pausedAt?: Date;
    resumedAt?: Date;
    canceledAt?: Date;
    cancelReason?: string;
    lastEvent?: string;
    lastEventAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface PlanPurchaseRequest {
  organizationId: string;
  planId: string;
  billingPeriod: "monthly" | "yearly";
}

export interface VerifyPaymentRequest {
  razorpaySubscriptionId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface PaymentResponse {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
}

export type Plan = {
  id: string;
  name: string;
  description?: string;
  monthlyPrice?: number;
  yearlyPrice?: number;
  yearlyDiscountPercent?: number;
  employeeCount?: number;
  gstPercent?: number;
  platformFee?: number;
  storageCapacityGB?: number;
  razorpayPlanId?: string | null;
  features?: string[];
  period?: string;
  interval?: number;
  createdAt?: string;
  updatedAt?: string;
  support?: {
    supportType: string;
    responseTime: string;
  };
  totalAmount?: number;
  subtotal?: number;
  savings?: {
    yearlySavings?: number;
    monthlySavings?: number;
  };
};
