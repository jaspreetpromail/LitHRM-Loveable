export interface IPermission {
  id: string;
  name: string;
  route: string;
  createdAt: string;
  updatedAt: string; 
  module: string;
  key: string;
  label: string;
  type: string; 
  default: boolean;
}

export interface IRolePermission {
  id: string;
  name: string;
  code: string;
  weight: number;
  description: string;
  viewAsAdmin: boolean;
  isDefault?: boolean;
  permissions?: IPermission[];
}

export interface IRole {
  id: string;
  name: string;
  code: string;
  weight: number;
  description: string;
  permissions: [];
}

export interface IRolePayload {
  name: string;
  code: string;
  description: string;
  permissions: string[];
}


