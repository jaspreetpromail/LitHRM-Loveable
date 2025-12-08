import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useEffect, useState } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

import YearPicker from '@/components/common/year-picker';
import cn from '@/utils/cn';
import MonthPicker from './month';

interface MonthYearFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  formClass?: string;
  disabled?: boolean;
  isMandatory?: boolean;
}

const MonthYearField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  disabled,
  formClass,
  isMandatory,
}: MonthYearFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [isMonthOpen, setIsMonthOpen] = useState(false);
  const [isYearOpen, setIsYearOpen] = useState(false);
  const currentDate = new Date();

  currentDate.setMonth(currentDate.getMonth() - 1);
  const previousMonth = currentDate.toLocaleString('en-US', { month: 'long' }).toLowerCase();
  const currentYear = currentDate.getFullYear();

  const [selectedMonth, setSelectedMonth] = useState<string>(previousMonth);
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  return (
    <FormField
      disabled={disabled}
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const errorState = fieldState as any;

        useEffect(() => {
          if (!field.value || !field.value.month || !field.value.year) {
            field.onChange({ month: previousMonth, year: currentYear });
          }
        }, []);

        const handleMonthChange = (month?: string) => {
          const newMonth = month || selectedMonth;
          const newYear = selectedYear;
          field.onChange({ month: newMonth, year: newYear });
          setSelectedMonth(newMonth);
          setIsMonthOpen(false);
        };

        const handleYearChange = (year?: number) => {
          const newYear = year || selectedYear;
          const newMonth = selectedMonth;
          field.onChange({ month: newMonth, year: newYear });
          setSelectedYear(newYear);
          setIsYearOpen(false);
        };

        return (
          <FormItem className={formClass}>
            {label && (
              <FormLabel>
                {label} {isMandatory && <span className="text-red-500">*</span>}
              </FormLabel>
            )}

            <div className="flex border w-max rounded-lg py-2 px-4">
              {/* Month Picker */}
              <Popover open={isMonthOpen} onOpenChange={setIsMonthOpen}>
                <PopoverTrigger asChild disabled={disabled}>
                  <Button
                    variant="ghost"
                    className={cn(
                      'flex items-center gap-x-2 ps-0 py-0 h-5  pe-0 rounded-lg border-0 text-input-placeholder capitalize text-sm',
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
                <YearPicker
                  disabled={disabled}
                  placeholder="& Year"
                  className="ps-1 pe-0 py-0 h-5 border-0 text-input-placeholder"
                  initialState={selectedYear}
                  callback={handleYearChange}
                />
              </Popover>
            </div>

            <span className="text-xs font-medium text-destructive">
              {errorState?.error?.month ? errorState?.error?.month?.message : errorState?.error?.message}
            </span>
          </FormItem>
        );
      }}
    />
  );
};

export default MonthYearField;
