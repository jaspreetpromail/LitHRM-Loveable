export interface ApiResponse<T> {
  isSuccess: boolean;
  code: number;
  message: string;
  data: T;
}

export interface IRemoveImageRequest {
  userId: string;
}

export interface IRemoveImage {
  isSuccess: boolean;
  code: number;
  message: string;
}

export interface EmployeeDetailsValues {
  fullName: string;
  email: string;
  employeeId: string;
  bloodGroup?: string;
  dob?: string;
  highestEducation?: string;
  address?: string;
  permanentAddress?: string;
  employeeType?: string;
  dateOfJoining?: string;
  maritalStatus?: string;
  emergencyContactNumber?: string | number | undefined;
  emergencyContactName?: string;
  aadharNumber?: string;
  panNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  img?: string;
}
export interface IBillingInformation {
  fullName: string;
  email: string;
  companyName: string;
  phoneNumber: string;
  address: string;
  city: string;
  state: string;
}

export interface IEmployee {
  userId: string;
  id: string;
  leaveBalance: number;
  createdAt: string;
  updatedAt: string;
  imgUrl?: string;
  fullName: string;
  phone?: string | number;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  employeeId?: string;
  status?: string;
  employeeType?: string;
  designation?: Designaiton;
  department?: IDepartment;
  dateOfJoining?: string;
  taxInformation?: ITaxInformation;
  salaryInformation?: ISSalaryInformation;
  leaveDetails?: ILeaveDetails;
  user?: IUser;
  aadharNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  panNumber?: string;
  reportingManager?: string | { user?: { id: string; fullName: string } };
  emergencyContactName?: string;
  emergencyContactNumber?: string | number;
  maritalStatus?: string;
  highestEducation?: string;
  permanentAddress?: string;
  organization?: string;
  salaryStructure?: ISalaryStructure;
  email?: string;
  esiNumber?: string;
  img?: string;
  relievingDate?: string;
  billingInformation?: IBillingInformation;
  customFields?:
    | {
        label: string;
        description?: string;
        value?: string;
      }[]
    | Record<string, string>;
}
export interface IUpdate {
  userId?: string;
  imgUrl?: string;
  fullName?: string;
  phone?: string;
  dob?: string | Date;
  bloodGroup?: string;
  address?: string;
  employeeId?: string;
  employeeType?: string;
  designationId?: string;
  departmentId?: string;
  dateOfJoining?: string;
  aadharNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  panNumber?: string;
  reportingManager?: string;
  relievingDate?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  maritalStatus?: string;
  highestEducation?: string;
  permanentAddress?: string;
  email?: string;
  salaryInformation?: ISalaryInformation;
  organization?: string;
}

export interface IDepartment {
  name?: string;
  id?: string;
  organization: string;
}

export interface Designaiton {
  name?: string;
  id?: string;
}

export interface ICategories {
  name?: string;
  id?: string;
}

export interface IEmployeeRating {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
  departmentRatingFactorId: string;
  ratingToId: string;
}

export interface IDesignation {
  name: string;
  description: string;
  departmentId: string;
  organization: string;
}

export interface IRatingFactor {
  id: string;
  name: string;
  description: string;
  organization?: string;
}

export interface IValue {
  id?: string;
  ratingName?: string;
  ratingValue?: number;
  organization?: string;
}

export interface IUser {
  id: string;
  fullName: string;
  email: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  phone?: string;
  imgUrl?: string; // Added to match API response
  role?: IRole;
}

export interface IRole {
  id: string;
  code: string;
  name: string;
}

export interface IPersonalInfo {
  imgUrl?: string;
  fullName?: string;
  phone?: string | number;
  dob?: Date | string;
  bloodGroup?: string;
  address?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  permanentAddress?: string;
  maritalStatus?: string;
  emergencyContact?: string;
  highestEducation?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string | number;
}

export interface IOfficialInfo {
  employeeType?: string;
  dateOfJoining?: Date | string;
  employeeId?: string;
  designationId?: string;
  departmentId?: string;
  reportingManager?: string;
  relievingDate?: string | Date;
}

export interface ITaxInformation {
  esiNumber?: string | null;
  pfNo?: string | null;
  aadharNumber?: string | null;
  panNumber?: string;
  customFields?:
    | {
        label: string;
        description?: string;
      }[]
    | Record<string, string>;
}

export interface ISetPassword {
  password?: string;
  confirmPassword?: string;
}

export interface ISSalaryInformation {
  grossSalary?: string | number;
  components?: ISalaryComponent[];
  salaryStructure?: ISalaryStructure;
}

export interface ISalaryInformation {
  grossSalary?: string | number;
  salaryStructure?: ISalaryStructure;
  components?: ISalaryComponent[];
}

export interface ISalaryStructure {
  id?: string;
  employee?: string;
  name?: string;
  paymentCycle?: string;
  components?: ISalaryComponent[];
}

export interface ISalaryComponent {
  _id?: string;
  componentName: string;
  componentType: string;
  isMandatory: boolean;
  value: number | string;
  valueType: string;
  order: number | string;
  amount: number | string;
}

export interface ILeaveDetails {
  casualLeaveCount?: string | number;
  halfLeaveCount?: string | number;
  shortLeaveCount?: string | number;
  emergencyLeaveCount?: string | number;
}
export interface IDepartmentDetails {
  departmentName?: string;
}

export interface IAddEmployee {
  user: IEUser;
  profile: IProfile;
}

export interface IAddRules {
  name?: string;
  leaveTypes?: string[];
  maxLeaveCount?: number;
  minLeaveCount?: number;
  minNoticeDays?: number;
  failureMessage?: string;
  allowManagerApproval?: boolean;
  ruleType?: string;
  organization?: string;
}

export interface IEditRules {
  name?: string;
  leaveTypes?: string[];
  maxLeaveCount?: number;
  minLeaveCount?: number;
  minNoticeDays?: number;
  failureMessage?: string;
  allowManagerApproval?: boolean;
  ruleType?: string;
  maxTimes?: number;
  organization?: string;
}

export interface IAddCategories {
  name: string;
}

export interface IAddEmployeeRating {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
  departmentRatingFactorId: string;
  ratingToId: string;
}

export interface IEditCategories {
  name?: string;
}

export interface IEditRating {
  ratingFactorId?: string;
  ratingValueIds?: string[];
}

export interface IEUser {
  fullName?: string;
  phone?: string | number;
  email?: string;
  password?: string;
}
export interface IProfile {
  imgUrl?: string;
  dob?: Date | string;
  bloodGroup?: string;
  address?: string;
  employeeType?: string;
  dateOfJoining?: Date | string;
  employeeId?: string;
  designation?: string;
  department?: string;
  taxInformation?: ITaxInformation;
  salaryInformation?: ISalaryInformation;
  leaveDetails?: ILeaveDetails;
  organization?: string;
}

export interface Role {
  id: string;
  name: string;
  code: string;
  weight: number;
  description: string;
  viewAsAdmin: boolean;
  permissions?: [];
}

export interface IAssignRole {
  roleId: string;
}

export interface IUpdateRole {
  message?: string;
}

export interface User {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  role: Role;
}

export interface Employee {
  id: string;
  fullName: string;
  imgUrl: string;
  dob: string;
  bloodGroup: string;
  address: string;
  employeeId: string;
  employeeType: string;
  designation: string;
  department: string;
  dateOfJoining: string;
  taxInformation: ITaxInformation;
  salaryInformation: ISalaryInformation;
  leaveDetails: ILeaveDetails;
  leaveBalance: number;
  createdAt: string;
  updatedAt: string;
  user: User;
}

interface Media {
  type?: string;
  name?: string;
  url?: string;
}

interface Document {
  name?: string;
  media?: Media[];
}

export interface IDocuments {
  id?: string;
  name?: string;
  media?: Media[];
  // documents?: Document[];
  createdAt?: string;
  updatedAt?: string;
  employee?: Employee;
}

export interface IPersonalInformationUpdate {
  userId?: string;
  fullName: string;
  phone?: string;
  dob?: Date;
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  maritalStatus?: string;
  highestEducation?: string;
  address?: string;
  permanentAddress?: string;
  email?: string;
  organization: string;
}

export interface IPersonalInformation {
  id: string;
  fullName: string;
  phone?: string;
  dob?: Date;
  bloodGroup?: string;
  emergencyContactName?: string;
  emergencyContactNumber?: string;
  maritalStatus?: string;
  highestEducation?: string;
  address?: string;
  permanentAddress?: string;
  email?: string;
}

export interface IOfficialInfoUpdate {
  userId?: string;
  employeeId?: string;
  employeeType?: string;
  departmentId?: string;
  designationId?: string;
  dateOfJoining?: Date;
  reportingManager?: string;
  relievingDate?: Date;
  organization: string;
}

export interface IOfficialInformation {
  id: string;
  employeeId?: string;
  employeeType?: string;
  departmentId?: string;
  designationId?: string;
  dateOfJoining?: Date;
  reportingManager?: string;
  relievingDate?: Date;
}
