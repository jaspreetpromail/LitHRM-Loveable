import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState } from 'react';

import YearPicker from './year';
import cn from '@/utils/cn';
import MonthPicker from './month';
import { CalendarDays, XCircle } from 'lucide-react';

interface MonthYearPickerProps {
  label?: string;
  className?: string;
  disabled?: boolean;
  isMandatory?: boolean;
  onSelect: (data: { month?: string; year?: number }) => void;
  resetFields: () => void;
}

const MonthYearPicker = ({ label, disabled, className, onSelect, resetFields }: MonthYearPickerProps): JSX.Element => {
  const [isMonthOpen, setIsMonthOpen] = useState(false);
  const [isYearOpen, setIsYearOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<string>('');
  const [selectedYear, setSelectedYear] = useState<number>();
  const [resetTrigger, setResetTrigger] = useState<boolean>(false);

  const handleMonthChange = (month?: string) => {
    const newMonth = month || selectedMonth;
    setSelectedMonth(newMonth);
    onSelect({ month: newMonth, year: selectedYear });
    setIsMonthOpen(false);
  };

  const handleYearChange = (year?: number) => {
    const newYear = year || selectedYear;
    setSelectedYear(newYear);
    onSelect({ month: selectedMonth, year: newYear });
    setIsYearOpen(false);
  };

  // Reset selected month and year
  const reset = () => {
    setSelectedMonth('');
    setSelectedYear(undefined);
    onSelect({}); // Clears the selected values
    resetFields(); // Triggers the parent function to reset filters
    setResetTrigger((prev) => !prev);
  };

  return (
    <div className={className}>
      {label && <span>{label}</span>}

      <div className="flex w-max items-center rounded-lg py-2 px-4 bg-white h-10">
        {/* Month Picker */}
        <Popover open={isMonthOpen} onOpenChange={setIsMonthOpen}>
          <PopoverTrigger asChild disabled={disabled}>
            <Button
              variant="ghost"
              className={cn(
                'flex items-center gap-x-2 ps-0 py-0 h-5 pe-0 rounded-lg border-0 text-input-placeholder capitalize text-xs',
                disabled && 'opacity-70',
              )}
            >
              {selectedMonth || 'month'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <MonthPicker selectedMonth={selectedMonth} onSelect={handleMonthChange} />
          </PopoverContent>
        </Popover>

        {/* Year Picker */}
        <Popover open={isYearOpen} onOpenChange={setIsYearOpen}>
          <div className="flex items-center gap-2">
            <YearPicker
              disabled={disabled}
              placeholder="& Year"
              className="ps-1 pe-0 py-0 h-5 border-0 text-input-placeholder"
              initialState={selectedYear}
              callback={handleYearChange}
              resetTrigger={resetTrigger}
            />
            {/* Show XCircle only when either month or year is selected */}
            {selectedMonth || selectedYear ? (
              <XCircle onClick={reset} className="size-4 text-current cursor-pointer" />
            ) : (
              <CalendarDays className="size-4 text-current" />
            )}
          </div>
        </Popover>
      </div>
    </div>
  );
};

export default MonthYearPicker;
