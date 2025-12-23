export interface IRatings {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
}

export interface IAddRatings {
  departmentId?: string;
  designationId?: string;
  ratingValueIds?: string[];
  ratingFactorIds?: string[];
  organization?: string;
}

export interface IEditRating {
  ratingFactor?: {
    ratingFactorId?: string;
    ratingValueIds?: string[];
  };
}

export interface IDepartmentRatingFactor {
    id: string;
    designation: Designation;
    ratingFactor?: RatingFactor;
  }
