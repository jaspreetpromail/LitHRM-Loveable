import { IEmployee } from './employee';

export interface ILeaveType {
  id: string;
  name: string;
  type?: string;
  isWFH: boolean;
  isShort: boolean;
  isWithoutPay: boolean;
  isAllowedOnNoLeaveDate: boolean;
  isAllowedOnPastDate: boolean;
  multiplyingFactorForLeaveAllowance: number;
  salaryDeductionMultiplier: number;
  createdAt: string;
  updatedAt: string;
  organization: string;
  options: string[];
}

export interface ILeaveTypeForm {
  name: string;
  type?: string;
  isWFH: boolean;
  isShort: boolean;
  isWithoutPay: boolean;
  isAllowedOnNoLeaveDate: boolean;
  isAllowedOnPastDate: boolean;
  multiplyingFactorForLeaveAllowance: number;
  salaryDeductionMultiplier: number;
  organization: string;
  options: string[];
}

// sdsd
export interface ILeaveBalance {
  id: string;
  validFrom: string; // ISO date string
  validTo: string; // ISO date string
  total: number;
  remaining: number;
  employee: IEmployee;
  leaveType: ILeaveType;
}

export interface IRLeaveBalanceFrom {
  id: string;
  validFrom: string;
  validTo: string;
  total: number;
  remaining: number;
  employee: {
    id: string;
    imgUrl?: string;
  };
  leaveType: {
    id: string;
  };
  organization: string;
}
