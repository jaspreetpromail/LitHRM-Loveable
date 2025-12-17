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
