export interface SalaryComponent {
  _id?: string;
  componentName: string;
  componentType: string;
  isMandatory: boolean;
  value: number | string;
  valueType: string | undefined;
  order: number;
  amount: number;
}

export interface Department {
  id?: string;
}

export interface Designation {
  id?: string;
}

export interface User {
  id?: string;
}

export interface Employee {
  id?: string;
  fullName?: string;
  imgUrl?: string;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  permanentAddress?: string;
  employeeId?: string;
  employeeType?: string;
  dateOfJoining?: string;
  maritalStatus?: string;
  emergencyContactNumber?: string;
  emergencyContactName?: string;
  highestEducation?: string;
  aadharNumber?: string;
  panNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  createdAt?: string;
  updatedAt?: string;
  department?: Department;
  designation?: Designation;
  user?: User;
}

export interface ISalary {
  id?: string;
  fromDate?: string;
  toDate?: string;
  components: SalaryComponent[];
  monthDays?: number;
  workDays?: number;
  deductionAmount?: number;
  netAmount?: number;
  grossSalary?: number;
  status?: string;
  employee?: Employee;
  leaveDays?: number;
}
