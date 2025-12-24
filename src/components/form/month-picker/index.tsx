import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import cn from '@/utils/cn';
import { CalendarDays, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import Month from './month';

type MonthPickerProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  className?: string;
  formClass?: string;
  isMandatory?: boolean;
  disabled?: boolean;
  full?: boolean;
  defaultToPreviousMonth?: boolean;
};

const MonthPickerField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  className,
  formClass,
  isMandatory,
  disabled = false,
  full = false,
  defaultToPreviousMonth = false,
}: MonthPickerProps<TFieldValues, TFieldName>): JSX.Element => {
  const [isMonthOpen, setIsMonthOpen] = useState(false);

  const getPreviousMonth = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const selectedMonth = field.value;

         useEffect(() => {
          if (defaultToPreviousMonth && !field.value) {
            field.onChange(getPreviousMonth());
          }
        }, []);

        const handleMonthChange = (month: string) => {
          field.onChange(month);
          setIsMonthOpen(false);
        };

        const resetMonth = () => {
          field.onChange('');
        };

        return (
          <FormItem className={formClass}>
            {label && (
              <FormLabel>
                {label} {isMandatory && <span className="text-red-500">*</span>}
              </FormLabel>
            )}
            <FormControl>
              <Popover open={isMonthOpen} onOpenChange={setIsMonthOpen}>
                <PopoverTrigger asChild disabled={disabled}>
                  <Button
                    variant="ghost"
                    className={cn(
                      'flex items-center gap-x-2 px-4 text-xs py-2 h-10 rounded-lg border border-input-border text-input-placeholder',
                      disabled && 'opacity-70',
                      full ? 'w-full justify-between' : '',
                      className,
                    )}
                  >
                    {selectedMonth ? selectedMonth : 'Month'}
                    {selectedMonth ? (
                      <XCircle
                        onClick={(e) => {
                          resetMonth();
                          e.stopPropagation();
                        }}
                        className="size-4 text-current cursor-pointer"
                      />
                    ) : (
                      <CalendarDays className="size-4 text-current" />
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 mt-1 -ml-4" align="start">
                  <Month selectedMonth={selectedMonth} onSelect={handleMonthChange} />
                </PopoverContent>
              </Popover>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default MonthPickerField;
