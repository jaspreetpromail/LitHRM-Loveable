export interface IHoliday {
  id: string;
  date: string;
  type: string;
  reason: string;
  organization: string;
}

export interface IEditHoliday {
  date: string | Date;
  type: string;
  reason: string;
  organization: string;
}

export interface IAddHoliday {
  date: string | Date;
  type: string;
  reason: string;
  organization: string;
}