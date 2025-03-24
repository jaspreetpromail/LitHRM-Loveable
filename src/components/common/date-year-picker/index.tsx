import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarDays, ChevronLeft, X } from 'lucide-react';
import React from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

import { Typography } from '@/components/common/typography';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { ChevronRight } from 'lucide-react';
import { Calendar } from './components/calander';
import YearPicker from './components/year-picker';

interface DateFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> {
  /** The name of the date field, used for form identification. */
  name: TFieldName;

  /** The control object from React Hook Form for managing form state. */
  control: Control<TFieldValues>;

  /** An optional label for the date input field. */
  label?: string;
  formClass?: string;

  /** An optional flag to disable the date input field. */
  disabled?: boolean;
  maxYear: number;
  isMandatory?: boolean;
  disableCurrentDate?:boolean;
}

/**
 * A component that renders a date picker input field, allowing users to select a date.
 *
 * The component displays a button to trigger the date picker popover. When a date is selected,
 * it updates the form state. The user can also clear the selected date.
 *
 * @param {DateFieldProps<TFieldValues, TFieldName>} props - The props for the DateField component.
 * @returns {JSX.Element} A JSX element representing the DateField component.
 */
const DateYearField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  disabled,
  disableCurrentDate=true,
  formClass,
  maxYear,
  isMandatory,
}: DateFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date>();
  const [year, setYear] = React.useState<number>(1999);
  const [selectedMonth, setSelectedMonth] = React.useState<number>(1);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const handleDateSelect = (selectedDate: Date | undefined) => {
          if (!selectedDate) return;
          const updatedDate = new Date(selectedDate);
          updatedDate.setFullYear(year);

          field.onChange(updatedDate);
          setDate(updatedDate);
          if (year) {
            setOpen(false);
          }
        };
        const selectYear = (year: number) => {
          setYear(year);

          if (!date) {
            const updatedDate = new Date(year, 0, 1);
            setDate(updatedDate);
            field.onChange(updatedDate);
          } else {
            const updatedDate = new Date(date);
            updatedDate.setFullYear(year);
            setDate(updatedDate);
            field.onChange(updatedDate);
          }
        };

        const handlePrevMonth = () => {
          setSelectedMonth((prev) => {
            if (prev === 0) {
              setYear((y) => y - 1);
              return 11;
            }
            return prev - 1;
          });
        };

        const handleNextMonth = () => {
          setSelectedMonth((prev) => {
            if (prev === 11) {
              setYear((y) => y + 1);
              return 0;
            }
            return prev + 1;
          });
        };

        const handleClearDate = () => {
          field.onChange('');
          setOpen(false);
        };

        React.useEffect(() => {
          if (date) {
            setSelectedMonth(date.getMonth());
          }
        }, [date]);

        return (
          <FormItem className={formClass}>
            {label && (
              <FormLabel>
                {label} {isMandatory && <span className="text-red-500">*</span>}
              </FormLabel>
            )}
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button 
                  variant="outline"
                  disabled={disabled}
                  className={cn(
                    'h-10 flex gap-x-4 w-full text-current bg-white px-4 text-left rounded-lg border-input-border',
                    disabled && 'opacity-70',
                  )}
                >
                  {field.value ? (
                    <div className="flex items-center gap-x-2">
                      <X
                        className="size-4"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClearDate();
                        }}
                      />
                      <Typography variant="small">{dateUtil(field.value).format('dd/MM/yyyy')}</Typography>
                    </div>
                  ) : (
                    <Typography variant="small" className="text-input-placeholder">
                      Pick a date
                    </Typography>
                  )}
                  <CalendarDays className="ml-auto size-4 text-current" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  components={{
                    IconLeft: () => <ChevronLeft onClick={handlePrevMonth} className="h-4 w-4" />,
                    IconRight: () => <ChevronRight onClick={handleNextMonth} className="h-4 w-4" />,
                    CaptionLabel: ({ displayMonth }) => (
                      <YearPicker displayMonth={displayMonth} initialState={year} callback={selectYear} maxYear={maxYear}  />
                    ),
                  }}
                  toYear={year}
                  month={new Date(year, selectedMonth)}
                  mode="single"
                  selected={field.value}
                  onSelect={handleDateSelect}
                  disabled={(date) =>
                    (disableCurrentDate && (date > new Date() || date < new Date('1900-01-01')))
                  }
                  
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default DateYearField;
