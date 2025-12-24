export interface ILeaveBalance {
  id: string;
  validFrom: string; 
  validTo: string; 
  total: number;
  remaining: number;
  employee: IEmployee;
  leaveType: ILeaveType;
}