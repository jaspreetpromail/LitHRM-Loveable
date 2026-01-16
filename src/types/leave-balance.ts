import { IEmployee } from './employee';
import { ILeaveType } from './leaves';

export interface ILeaveBalance {
  id: string;
  year: number;
  validFrom: string; 
  validTo: string; 
  openingBalance: number;
  currentBalance: number;
  employee: IEmployee;
  leaveType: ILeaveType;
  balanceFromPreviousYear: number;
  carryForwarded: number;
  encashment: number;
}