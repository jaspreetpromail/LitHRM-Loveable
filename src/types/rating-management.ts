export interface IRatings {
  id: string;
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
  designation?: {
    id?: string;
    name?: string;
    department?: {
      id?: string;
      name?: string;
    };
  };
  ratingFactor?: {
    factor?: {
      id?: string;
      name?: string;
      description?: string;
    };
    ratingValues?: Array<{
      id?: string;
      ratingName?: string;
      ratingValue?: number;
    }>;
    ratingValueIds?: string[];
  };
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
}
