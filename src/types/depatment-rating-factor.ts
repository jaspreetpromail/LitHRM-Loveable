interface Department {
    id: string;
    name: string;
    status?: string;
    createdAt?: string;
    updatedAt?: string;
  }
  
  interface Designation {
    id: string;
    name: string;
    department: Department;
  }
  
  interface RatingFactorDetail {
    id: string;
    name: string;
    description?: string;
    createdAt?: string;
    updatedAt?: string;
  }
  
  interface RatingValue {
    id: string;
    ratingName: string;
    ratingValue: number;
    createdAt?: string;
    updatedAt?: string;
  }
  
  interface RatingFactor {
    factor: RatingFactorDetail;
    ratingValues?: RatingValue[];
  }
  
  export interface IDepartmentRatingFactor {
    id: string;
    designation: Designation;
    ratingFactor?: RatingFactor;
  }
  