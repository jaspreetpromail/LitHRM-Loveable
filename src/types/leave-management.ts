export interface ILeaveType {
  id: string;
  name: string;
  isWFH: boolean;
  isWithoutPay: boolean;
  isAllowedOnNoLeaveDate: boolean;
  isAllowedOnPastDate: boolean;
  multiplyingFactorForLeaveAllowance: number;
  salaryDeductionMultiplier: number;
  createdAt: string;
  updatedAt: string;
}

 export interface ILeaveTypeForm {
  name: string;
  isWFH: boolean;
  isWithoutPay: boolean;
  isAllowedOnNoLeaveDate: boolean;
  isAllowedOnPastDate: boolean;
  multiplyingFactorForLeaveAllowance: number;
  salaryDeductionMultiplier: number;
}
