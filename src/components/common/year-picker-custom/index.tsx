import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import cn from '@/utils/cn';
import { CalendarDays, XCircle } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import YearCalender from './year';

interface YearPickerProps {
  initialState?: number;
  callback: (year?: number) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
  resetTrigger: () => void;
  full?: boolean;
  defaultToCurrentYear?: boolean;
}

const YearPickerCustom: React.FC<YearPickerProps> = ({
  initialState,
  callback,
  className,
  placeholder,
  disabled,
  resetTrigger,
  full,
  defaultToCurrentYear = false,
}) => {
  const getCurrentYear = () => new Date().getFullYear();
  
  const [year, setYear] = useState<number | undefined>(initialState);
  const [open, setOpen] = useState<boolean>(false);
  const highlightYear = defaultToCurrentYear ? getCurrentYear() : year;

  const handleYearChange = (year?: number) => {
    setYear(year);
    setOpen(false);
    callback(year);
  };

  const reset = () => {
    setYear(undefined);
    resetTrigger();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger disabled={disabled} asChild>
        <Button
          variant="white"
          className={cn(
            'h-10 flex gap-x-2 w-auto text-current bg-white px-4 text-left font-normal rounded-lg border-input-border',
            className,
          )}
        >
          {year ? (
            <Typography variant="body-small">{year}</Typography>
          ) : (
            <Typography variant="small" className="text-input-placeholder">
              {placeholder ? placeholder : 'Pick a year'}
            </Typography>
          )}
          {year ? (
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
      <PopoverContent className="w-auto p-0" align="start">
        <YearCalender
          selectedYear={highlightYear}
          onSelect={handleYearChange}
          minYear={new Date().getFullYear() - 2}
          maxYear={new Date().getFullYear()}
        />
      </PopoverContent>
    </Popover>
  );
};

export default YearPickerCustom;