export interface IPolicy {
  id?: string;
  html?: string;
  createdAt?: string;
  updatedAt?: string;
  name?: string;
}

export interface IPolicies {
  name: string;
  html: string;
  organization: string;
}

export interface IEditPolicy {
  html: string;
  name: string;
}

export interface IPolicies {
  html: string;
  name: string;
}