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