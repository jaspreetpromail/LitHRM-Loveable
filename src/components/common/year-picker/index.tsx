import React, { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import cn from '@/utils/cn';
import { Typography } from '@/components/common/typography';
import YearCalender from '@/components/ui/year-calender';

interface YearPickerProps {
  initialState?: number;
  callback: (year?: number) => void;
  className?: string;
  placeholder?: string;
  disabled?: boolean;
}

const YearPicker: React.FC<YearPickerProps> = ({ initialState, callback, className, placeholder, disabled }) => {
  const [year, setYear] = useState<number | undefined>(initialState);
  const [open, setOpen] = useState<boolean>(false);

  const handleYearChange = (year?: number) => {
    setYear(year);
    setOpen(false);
    callback(year);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger disabled={disabled} asChild>
        <Button
          variant="white"
          className={cn(
            'h-10 flex gap-x-4 w-auto text-current bg-white px-4 text-left font-normal rounded-lg border-input-border',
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
          <CalendarDays className="size-4 text-current" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <YearCalender
          selectedYear={year}
          onSelect={handleYearChange}
          minYear={1900}
          maxYear={new Date().getFullYear()}
        />
      </PopoverContent>
    </Popover>
  );
};

export default YearPicker;
