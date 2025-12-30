export interface IValue {
  id: number;
  ratingName?: string;
  ratingValue?: number;
}

export interface IAddValue {
  ratingName?: string;
  ratingValue?: number;
  organization?: string;
}

export interface IEditValue {
  id: number;
  ratingName?: string;
  ratingValue?: number;
}
