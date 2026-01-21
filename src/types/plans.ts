export interface IOrganizationPlan {
  id: string;
  name: string;
  type?: string;
  price?: number;
  amountBeforeGST?: number;
  gstAmount?: number;
  finalPrice?: number;
  currency?: string;
  currencyDetail?: {
    currencySymbol?: string;
    currency?: string;
    timezone?: string;
    countryCode?: string;
    countryName?: string;
    callingCode?: string;
  };
  gstPercent?: number;
  pricingBreakdown?: PricingBreakdown;
  platformFee?: number;
  limits?: {
    employees?: number;
    storage?: number;
  };
  timezone?: string;
  razorpayPlanId?: string;
  features?: string[];
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  isFree?: boolean;
  isActive?: boolean;
}

interface PricingBreakdown {
  monthly: IPricingBreakdown;
  yearly: IPricingBreakdown;
}

interface IPricingBreakdown {
  basePrice: number;
  // platformFee: number;
  beforeGST: number;
  gstAmount: number;
  finalPrice: number;
  discountAmount: number;
  priceAfterDiscount: number;
}
export interface IPlanPayload {
  name: string;
  price: number;
  currency: 'USD' | 'INR';
  type: 'monthly' | 'yearly';
  limits: {
    employees: number;
    storage: number;
  };
  gstPercent: number;
  razorpayPlanId: string | null;
  features: string[];
  isFree: boolean;
}