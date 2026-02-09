export interface IRAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
  isAssigned: boolean;
  createdAt: string;
  updatedAt: string;
  employee?: { id: string; fullName: string }[];
  needRepair?: { isRequired: boolean; comments: string };
}
