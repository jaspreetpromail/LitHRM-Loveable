export interface ILeaveType {
  id?: string;
  name?: string;
  isWFH?: boolean;
  isWithoutPay?: boolean;
  isAllowedOnNoLeaveDate?: boolean;
  isAllowedOnPastDate?: boolean;
  multiplyingFactorForLeaveAllowance?: number;
  salaryDeductionMultiplier?: number;
  createdAt?: string;
  updatedAt?: string;
  options: string[];
}

export interface INoticeRule {
  id?: string;
  name?: string;
  leaveTypes?: ILeaveType[];
  maxLeaveCount?: number;
  minLeaveCount?: number;
  failureMessage?: string;
  allowManagerApproval?: boolean;
  maxTimes?: number;
  includeWeekends?: boolean;
  includeHolidays?: boolean;
  status?: string; // New key added
  noticePeriodDays?: number; // New key
  minNoticeDays?: number; // New key
  minLeaveDays?: number; // New key
  maxLeaveDays?: number; // New key
  createdBy?: string; // New key
  updatedBy?: string; // New key
  createdAt?: string; // New key
  updatedAt?: string; // New key
  timePeriod?: string;
  organization?: string;
}
