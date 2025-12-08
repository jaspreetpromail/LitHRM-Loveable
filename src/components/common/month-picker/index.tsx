import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useEffect, useState } from 'react';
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
  full?: boolean;
  defaultToPreviousMonth?: boolean;
}

const MonthPicker = ({
  label,
  disabled,
  className,
  onSelect,
  resetFields,
  full = false,
  defaultToPreviousMonth= false,
}: MonthYearPickerProps): JSX.Element => {
   const [isMonthOpen, setIsMonthOpen] = useState(false);

    const getPreviousMonth = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  };

  const [selectedMonth, setSelectedMonth] = useState<string>('');
const highlightMonth = defaultToPreviousMonth ? getPreviousMonth() : selectedMonth;

  const handleMonthChange = (month?: string) => {
    const newMonth = month || selectedMonth;
    setSelectedMonth(newMonth);
    onSelect(newMonth);
    setIsMonthOpen(false);
  };

  const reset = () => {
    setSelectedMonth('');
    onSelect(''); 
    resetFields(); 
  };

  return (
    <div className={className}>
      {label && <span>{label}</span>}

      <div className={cn('flex items-center rounded-lg py-2 px-4 bg-white h-10', full ? 'w-full' : 'w-max')}>
        {/* Month Picker */}
        <Popover open={isMonthOpen} onOpenChange={setIsMonthOpen}>
          <PopoverTrigger asChild disabled={disabled}>
            <Button
              variant="ghost"
              className={cn(
                'flex items-center gap-x-2 ps-0 py-0 h-5 pe-0 rounded-lg border-0 text-input-placeholder text-xs',
                disabled && 'opacity-70',
                full ? 'w-full justify-between' : '',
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
            <Month selectedMonth={highlightMonth} onSelect={handleMonthChange} />
          </PopoverContent>
        </Popover>

        {/* Year Picker */}
      </div>
    </div>
  );
};

export default MonthPicker;
