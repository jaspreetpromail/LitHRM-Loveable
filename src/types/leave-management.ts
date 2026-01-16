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
  openingBalance: number;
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
  currentBalance?: number;
  year?: number;
}

export interface LeaveBalance {
  leaveTypeId: string;
  openingBalance: number;
  currentBalance: number;
  year: number;
  organization: string;
  isCarryForward?: boolean;
  carryForwardCount?: number;
  employeeIds: string[];
  employeeId?: string;
}

export interface ILeaveBalanceLog {
  id: string;
  leave: {
    date: string;
    dayType: string;
    timeOfDay?: string | null;
    _id: string;
  }[];
  leaveType: string;
  action: 'approved' | 'rejected' | 'cancelled' | string;
  balanceChanged: number;
  previousBalance: number;
  newBalance: number;
  type: string;
}
