import { IUser } from "./employee";

/** Generic wrapper for API success responses */
export interface ApiResponse<T> {
  isSuccess: boolean;
  code: number;
  message: string;
  data: T;
}
export interface PersonRef {
  id: string;
  fullName:string;
  employeeId:string;
}

export interface Project { 
  id: string;
  code: string;
  name: string;
  clientName: string;
  startDate: string;          
  endDate: string;            
  description: string;
  comments: string;
  document: any[];            
  status: 'Active' | string;  
  priority: 'Low' | 'Medium' | 'High' | string;
  createdAt: string;          
  updatedAt: string;     
  organization: string;
  members: PersonRef[];
  incharge: PersonRef;
}

export type ProjectResponse = ApiResponse<Project>;

