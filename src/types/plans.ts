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
  };
  employeeCount?: number;
  gstPercent?: number;
  // platformFee?: number;
  pricingBreakdown?: PricingBreakdown;
  storageCapacityGB?: number;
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
