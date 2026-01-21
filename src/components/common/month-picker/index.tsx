import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useEffect, useState } from 'react';
import cn from '@/utils/cn';
import { CalendarDays, XCircle } from 'lucide-react';
import Month from './month';

interface MonthYearPickerProps {
  initialState?: number | string;
  label?: string;
  className?: string;
  disabled?: boolean;
  isMandatory?: boolean;
  onSelect: (month?: string) => void;
  resetTrigger: () => void;
  full?: boolean;
  defaultToPreviousMonth?: boolean;
}

const MonthPicker = ({
  initialState,
  label,
  disabled,
  className,
  onSelect,
  resetTrigger,
  full = false,
  defaultToPreviousMonth = false,
}: MonthYearPickerProps): JSX.Element => {
  const getMonthName = (monthIndex: number): string => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(monthIndex);
    return date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  };

  const [isMonthOpen, setIsMonthOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    initialState !== undefined
      ? (typeof initialState === 'number' ? getMonthName(initialState) : initialState)
      : ''
  );

  useEffect(() => {
    if (initialState !== undefined) {
      setSelectedMonth(typeof initialState === 'number' ? getMonthName(initialState) : initialState);
    }
  }, [initialState]);

  const getPreviousMonth = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  };

  const highlightMonth = selectedMonth || getPreviousMonth();

  const handleMonthChange = (month?: string) => {
    const newMonth = month || selectedMonth;
    setSelectedMonth(newMonth);
    onSelect(newMonth);
    setIsMonthOpen(false);
  };

  const reset = () => {
    setSelectedMonth('');
    onSelect('');
    resetTrigger();
  };

  return (
    <div className={className}>
      {label && <span>{label}</span>}

      <div className={cn('flex items-center rounded-xl py-2 px-4 bg-white h-10', full ? 'w-full' : 'w-full')}>
        {/* Month Picker */}
        <Popover open={isMonthOpen} onOpenChange={setIsMonthOpen}>
          <PopoverTrigger asChild disabled={disabled}>
            <Button
              variant="ghost"
              className={cn(
                'flex w-full items-center text-gray-400 justify-between gap-x-2 ps-0 py-0 h-5 pe-0 rounded-lg border-0 text-input-placehold text-xs',
                disabled && 'opacity-70',
                full ? 'w-full justify-between text-gray-400' : '',
              )}
            >
              <span className={cn('text-xs', selectedMonth ? 'text-[#4A4949]' : 'text-gray-400')}>
                {selectedMonth || 'Filter by Month'}
              </span>
              {selectedMonth ? (
                <XCircle
                  onClick={(e) => {
                    reset(), e.stopPropagation();
                  }}
                  className="size-4 text-current cursor-pointer"
                />
              ) : (
                <CalendarDays className="size-4 text-current text-gray-400" />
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
