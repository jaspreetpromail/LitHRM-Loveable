import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState } from 'react';

import cn from '@/utils/cn';
import { CalendarDays, XCircle } from 'lucide-react';
import Month from './month';

interface MonthYearPickerProps {
  label?: string;
  className?: string;
  disabled?: boolean;
  isMandatory?: boolean;
  onSelect: (month?: string) => void;
  resetFields: () => void;
}

const MonthPicker = ({ label, disabled, className, onSelect, resetFields }: MonthYearPickerProps): JSX.Element => {
  const [isMonthOpen, setIsMonthOpen] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<string>('');

  const handleMonthChange = (month?: string) => {
    const newMonth = month || selectedMonth;
    setSelectedMonth(newMonth);
    onSelect(newMonth);
    setIsMonthOpen(false);
  };

  // Reset selected month and year
  const reset = () => {
    setSelectedMonth('');
    onSelect(''); // Clears the selected values
    resetFields(); // Triggers the parent function to reset filters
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
                'flex items-center gap-x-2 ps-0 py-0 h-5 pe-0 rounded-lg border-0 text-input-placeholder text-xs',
                disabled && 'opacity-70',
              )}
            >
              {selectedMonth || 'Filter by Month'}
              {selectedMonth ? (
                <XCircle
                  onClick={(e) => {
                    reset(), e.stopPropagation();
                  }}
                  className="size-4 text-current cursor-pointer"
                />
              ) : (
                <CalendarDays className="size-4 text-current" />
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 mt-2.5 -ml-4" align="start">
            <Month selectedMonth={selectedMonth} onSelect={handleMonthChange} />
          </PopoverContent>
        </Popover>

        {/* Year Picker */}
      </div>
    </div>
  );
};

export default MonthPicker;
