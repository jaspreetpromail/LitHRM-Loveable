export interface IRDepartment {
    id?: string;
    name?: string;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
  }
  
  interface Designation {
    id?: string;
    name?: string;
    description?: string;
    department?: IRDepartment;
  }
  
  interface RatingValue {
    id?: string;
    ratingName?: string;
    ratingValue?: number;
    createdAt?: string;
    updatedAt?: string;
  }
  
  interface RatingFactor {
    id?: string;
    name?: string;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
  }
  
  interface RatingFactorItem {
    ratingFactor?: RatingFactor;
    ratingValues?: RatingValue[];
  }
  
  interface EmployeeRating {
    id?: string;
    designation?: Designation;
    ratingFactors?: RatingFactorItem[];
  }
  