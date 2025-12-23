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