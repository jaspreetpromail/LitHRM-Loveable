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
  isOncePerMonth: boolean;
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
  isOncePerMonth: boolean;
  multiplyingFactorForLeaveAllowance: number;
  salaryDeductionMultiplier: number;
  organization: string;
  options: string[];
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
  isCarryForward?: boolean;
  carryForwardCount?: number;
}

export interface LeaveBalance {
  validFrom: string | Date;
  validTo: string | Date;
  leaveTypeId: string;
  total: number;
  remaining: number;
  organization: string;
  isCarryForward?: boolean;
  carryForwardCount?: number;
  employeeIds: string[];
  employeeId?: string;
}
