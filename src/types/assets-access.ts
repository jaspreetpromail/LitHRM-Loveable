export interface IRAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  employee?: { id: string; fullName: string } | string;
  needRepair?: {isRequired: boolean; comments: string}
}
