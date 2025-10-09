export interface IReferenceCode {
  id: string;
  refNo: string;
  purpose: string;
  isUsed: boolean;
  organization: string;
  createdAt: string;
  updatedAt: string;
}

export type IReferenceCodePayload = Omit<IReferenceCode, 'id' | 'createdAt' | 'updatedAt'>;

export interface IReferenceCodeListResponse {
  isSuccess: boolean;
  items: IReferenceCode[];
}
