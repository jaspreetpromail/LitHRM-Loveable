export interface IDesignation {
  id: string;
  name: string;
  description: string;
  department?: {
    id?: string;
    name?: string;
  };
}

export interface IAddDesignation {
  name?: string;
  description?: string;
  organization?: string;
}

export interface IEditDesignation {
  name?: string;
  description?: string;
}