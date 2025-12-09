import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarDays, XCircle } from 'lucide-react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';
import cn from '@/utils/cn';
import YearCalender from '@/components/ui/year-calender';

type YearFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  className?: string;
  formClass?: string;
  isMandatory?: boolean;
  disabled?: boolean;
  full?: boolean; // for full width button
  defaultToCurrentYear?: boolean;
};

const YearField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  className,
  formClass,
  isMandatory,
  disabled = false,
  full = false,
  defaultToCurrentYear = false,
}: YearFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [isYearOpen, setIsYearOpen] = useState(false);
  const getCurrentYear = () => new Date().getFullYear();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const selectedYear = field.value;

         useEffect(() => {
          if (defaultToCurrentYear && !field.value) {
            field.onChange(getCurrentYear());
          }
        }, []);

        const handleYearChange = (year?: number) => {
          field.onChange(year);
          setIsYearOpen(false);
        };

        const resetYear = () => {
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
              <Popover open={isYearOpen} onOpenChange={setIsYearOpen}>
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
                    {selectedYear ? selectedYear : 'Year'}
                    {selectedYear ? (
                      <XCircle
                        onClick={(e) => {
                          resetYear();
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
                  <YearCalender
                    selectedYear={selectedYear}
                    onSelect={handleYearChange}
                    minYear={1900}
                    maxYear={new Date().getFullYear()}
                  />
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

export default YearField;
