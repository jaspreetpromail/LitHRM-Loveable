interface WeeklyRecord {
  date?: string;
  totalHours?: number;
  status?: 'Missing' | 'Present' | 'Partial';
}

interface WeekDates {
  weekStart?: string;
  weekEnd?: string;
}

interface Summary {
  missedCheckIn?: number;
  missedCheckOut?: number;
  weeklyWorkingHours?: number;
  weeklyWorkingDays?: number;
}

export interface IWeeklyData {
  weeklyRecords?: WeeklyRecord[];
  weekDates?: WeekDates;
  summary?: Summary;
}
