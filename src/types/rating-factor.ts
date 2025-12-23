export interface IRatingFactor {
  id: string;
  name: string;
  description: string;
}

export interface IAddFactor {
  name: string;
  organization?: string;
}

export interface IEditFactor {
  name: string;
}

export interface IRatingFactor {
  id: string;
  name: string;
  description: string;
  organization?: string;
}

export interface IRatings {
  departmentId: string;
  designationId: string;
  ratingFactorId: string;
  ratingValueId: string;
  organization: string;
}