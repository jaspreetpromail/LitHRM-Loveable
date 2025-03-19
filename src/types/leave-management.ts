// Main response interface
export interface ILeaveTypes {
    isSuccess: boolean;
    items: Item[];
    total: number;
    pageSize: number;
    pageNo: number;
  }
  
  // Item interface
  interface Item {
    id: string;
    name: string;
    isWFH: boolean;
    isWithoutPay: boolean;
    isAllowedOnNoLeaveDate: boolean;
    isAllowedOnPastDate: boolean;
    multiplyingFactorForLeaveAllowance: number;
    salaryDeductionMultiplier: number;
    createdAt: string; // ISO Date string
    updatedAt: string; // ISO Date string
  }
  