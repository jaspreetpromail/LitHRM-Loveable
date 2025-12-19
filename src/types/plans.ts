export interface IOrganizationPlan {
  id: string;
  name: string;
  monthlyPrice?: number;
  currency?: string;
  currencyDetail?: {
    currencySymbol?: string;
    currency?: string;
  };
  yearlyDiscountPercent?: number;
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
