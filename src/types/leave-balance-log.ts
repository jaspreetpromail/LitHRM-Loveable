import { IEmployee } from './employee';
import { ILeaveType } from './leave-management';

export interface ILeaveBalanceLog {
  id: string;
  employee: IEmployee;
  leaveType: ILeaveType;
  cycle: {
    from: string;
    to: string;
  };
  opening: number;
  carryForward: number;
  used: number;
  organization: string;
}
