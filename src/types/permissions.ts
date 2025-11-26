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