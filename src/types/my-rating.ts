import { ISalaryInformation, ITaxInformation, ILeaveDetails } from './employee';

export interface IRMyRating {
  id?: string;
  month?: string;
  organization?: string;
  year?: string;
  comment?: string;
  averageRating?: number;
  designation?: {
    id?: string;
    name?: string;
    department?: {
      id?: string;
      name?: string;
      status?: string;
      createdAt?: string;
      updatedAt?: string;
    };
  };
  
  departmentRatingFactors?: Array<{
    id?: string;
    designation?: {
      id?: string;
      name?: string;
      department?: {
        id?: string;
        name?: string;
        status?: string;
        createdAt?: string;
        updatedAt?: string;
      };
    };
    ratingFactor?: {
      factor?: {
        id?: string;
        name?: string;
        description?: string;
        createdAt?: string;
        updatedAt?: string;
      };
      ratingValues?: Array<{
        id?: string;
        ratingName?: string;
        ratingValue?: number;
        createdAt?: string;
        updatedAt?: string;
      }>;
    };
  }>;
  ratingTo?: {
    id?: string;
    fullName?: string;
    dob?: string;
    bloodGroup?: string;
    address?: string;
    employeeId?: string;
    employeeType?: string;
    imgUrl?: string;
    designation?: {
      id?: string;
    };
    dateOfJoining?: string;
    reportingManager?: string;
    aadharNumber?: string;
    panNumber?: string;
    taxInformation?: ITaxInformation;
    salaryInformation?: ISalaryInformation;
    leaveDetails?: ILeaveDetails;
    leaveBalance?: number;
    createdAt?: string;
    updatedAt?: string;
    department?: {
      id?: string;
    };
    user?: {
      id?: string;
    };
  };
}

export interface IAssignRating {
  averageRating?: number;
  comment?: string;
  ratingFactors?: RatingFactor[];
  ratingTo?: RatingTo;
}
export interface IRAssignRating {
  averageRating?: number;
  comment?: string;
  ratingFactors?: IRatingFactor[];
  ratingTo?: RatingTo;
}

interface RatingFactor {
  factor?: {
    id?: string;
    name?: string;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
  };
  ratingValues?: RatingValue[];
}
interface IRatingFactor {
  factor?: {
    id?: string;
    name?: string;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
  };
  value?: RatingValue;
}

interface RatingValue {
  id?: string;
  ratingName?: string;
  ratingValue?: number;
  createdAt?: string;
  updatedAt?: string;
}

interface RatingTo {
  id?: string;
  fullName?: string;
  imgUrl?: string;
  dob?: string;
  bloodGroup?: string;
  address?: string;
  permanentAddress?: string;
  employeeId?: string;
  employeeType?: string;
  designation?: {
    id?: string;
    name?: string;
  };
  dateOfJoining?: string;
  maritalStatus?: string;
  emergencyContactNumber?: string;
  highestEducation?: string;
  reportingManager?: string;
  aadharNumber?: string;
  panNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
  taxInformation?: ITaxInformation;
  salaryInformation?: ISalaryInformation;
  leaveDetails?: ILeaveDetails;
  leaveBalance?: number;
  createdAt?: string;
  updatedAt?: string;
  department?: {
    id?: string;
  };
  user?: {
    id?: string;
  };
}
