interface PolicyCategory {
    id?: string;
    name?: string;
    createdAt?: string;
    updatedAt?: string;
  }
  
 export interface Policy {
    id?: string;
    text?: string;
    link?: string;
    createdAt?: string;
    updatedAt?: string;
    policyCategory?: PolicyCategory;
  }
  