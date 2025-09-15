// Datepicker.tsx
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import cn from '@/utils/cn';
import { CalendarDays, X } from 'lucide-react';
import { useState } from 'react';
import { Typography } from '../typography';
import { dateUtil } from '@/utils/date';
import { Calendar } from '@/components/ui/calendar';

export type RangeValue = {
  from?: Date;
  to?: Date;
};

interface DatepickerProps {
  initialState?: Date | RangeValue;
  callback: (date?: Date | RangeValue) => void;
  placeholder?: string;
  mode?: 'single' | 'range';
}

const Datepicker: React.FC<DatepickerProps> = ({
  initialState,
  callback,
  placeholder = 'Pick a Date',
  mode = 'single',
}) => {
  const [date, setDate] = useState<Date | RangeValue | undefined>(initialState);
  const [open, setOpen] = useState(false);

  const isRangeComplete = (val: Date | RangeValue | undefined): val is RangeValue =>
    val !== undefined && typeof val === 'object' && 'from' in val && val.from !== undefined && val.to !== undefined;

  const handleDateSelect = (val: Date | RangeValue | undefined) => {
    setDate(val);
    if (mode === 'single' || (mode === 'range' && isRangeComplete(val))) {
      setOpen(false);
    }
    callback(val);
  };

  const handleClearDate = () => {
    const clearedValue = mode === 'range' ? { from: undefined, to: undefined } : undefined;
    setDate(clearedValue);
    setOpen(false);
    callback(clearedValue);
  };

  const renderLabel = () => {
    if (!date) return placeholder;

    if (mode === 'single' && date instanceof Date) {
      return dateUtil(date).format('dd/MM/yyyy');
    }

    if (mode === 'range' && isRangeComplete(date)) {
      return `${dateUtil(date.from!).format('dd/MM/yyyy')} - ${dateUtil(date.to!).format('dd/MM/yyyy')}`;
    }

    return placeholder;
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'h-10 flex gap-x-4 w-auto text-current bg-white px-4 text-left font-normal rounded-xl border-white',
          )}
        >
          {date && renderLabel() !== placeholder ? (
            <div className="flex items-center gap-x-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearDate();
                }}
              >
                <X className="size-4" />
              </button>
              <Typography variant="small">{renderLabel()}</Typography>
            </div>
          ) : (
            <Typography variant="small" className="text-gray-400">
              {placeholder}
            </Typography>
          )}
          <CalendarDays className="ml-auto text-gray-400 size-4 text-current" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-auto p-4 flex gap-4" align="start">
        {mode === 'range' ? (
          <>
            <div>
              <Typography variant="small" className="mb-2 block text-gray-600">
                From
              </Typography>
              <Calendar
                mode="single"
                selected={date && 'from' in date ? date.from : undefined}
                onSelect={(val: Date | undefined) =>
                  handleDateSelect({ from: val, to: date && 'to' in date ? date.to : undefined })
                }
                disabled={(d) => d > new Date() || d < new Date('1900-01-01')}
                initialFocus
              />
            </div>
            <div>
              <Typography variant="small" className="mb-2 block text-gray-600">
                To
              </Typography>
              <Calendar
                mode="single"
                selected={date && 'to' in date ? date.to : undefined}
                onSelect={(val: Date | undefined) =>
                  handleDateSelect({ from: date && 'from' in date ? date.from : undefined, to: val })
                }
                disabled={(d) =>
                  d > new Date() || d < (date && 'from' in date && date.from ? date.from : new Date('1900-01-01'))
                }
              />
            </div>
          </>
        ) : (
          <Calendar
            mode="single"
            selected={date instanceof Date ? date : undefined}
            onSelect={(val: Date | undefined) => handleDateSelect(val)}
            disabled={(d) => d > new Date() || d < new Date('1900-01-01')}
          />
        )}
      </PopoverContent>
    </Popover>
  );
};

export default Datepicker;