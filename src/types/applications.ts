import { strings } from './../utils/helpers';
export interface IJobs {
  id?: string;
  title?: string;
  jobType?: string;
  skills?: string;
  qualification?: string;
  salaryRange: {
    min?: number;
    max?: number;
  };
  experienceRequired?: string;
  status?: string;
  description?: string;
  location?: string;
}

export interface ApplicationsType {
  id?: string;
  candidateName?: string;
  email?: string;
  phone?: number;
  stages?: any[];
  resumeUrl?: string;
  referrerName?: string;
  job?: {
    title?: string;
  };
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  organization?: {
    id?: string;
  };
}

