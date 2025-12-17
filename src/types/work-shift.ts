import { IDepartment } from './employee';

export interface IWorkShift {
  id?: string;
  department?: IDepartment;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  createdAt?: string;
  updatedAt?: string;
  isDefault?: boolean;
  startTime?: string;
  endTime?: string;
  organization?: string;
}

export interface IWorkShiftDays {
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
}

export interface IEditWorkShift {
  departmentId?: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  startTime?: string;
  endTime?: string;
  isDefault?: boolean;
  organization?: string;
}

export interface IAddWorkShift {
  departmentId?: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  startTime?: string;
  endTime?: string;
  isDefault?: boolean;
  organization?: string;
}
