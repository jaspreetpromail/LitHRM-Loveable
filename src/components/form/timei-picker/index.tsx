import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useEffect, useState } from 'react';
import { Control, FieldPath, FieldValues, useForm } from 'react-hook-form';
import cn from '@/utils/cn';
import CommonSelect from '@/components/common/select-option';
import CommonSelectCustom from '@/components/common/select-option/custom-select';
import { min } from 'lodash';

interface TimePickerFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  formClass?: string;
  disabled?: boolean;
  isMandatory?: boolean;
}

const TimePickerField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  disabled,
  formClass,
  isMandatory,
}: TimePickerFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const timeOptions = [...Array(12).keys()].map((h) => ({
    label: h < 9 ? `0${h + 1}` : String(h + 1),
    value: h < 9 ? `0${h + 1}` : String(h + 1),
  }));

  const minuteOptions = [...Array(60).keys()].map((m) => {
    const label = m < 10 ? `0${m}` : `${m}`;
    return { label, value: label };
  });

  const periodOptions = [
    { label: 'AM', value: 'AM' },
    { label: 'PM', value: 'PM' },
  ];

  return (
    <FormField
      disabled={disabled}
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const errorState = fieldState as any;

        // Parse existing value (e.g., "10:00 AM") into parts

        const [selectedHour, setSelectedHour] = useState<string>('');
        const [selectedMinute, setSelectedMinute] = useState<string>('');
        const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');

        // Sync internal state with field.value
        useEffect(() => {
          if (field.value) {
            const value = field.value ? field.value : '';
            const [hour, minute] = value.split(' ')[0].split(':');
            const period = value.split(' ')[1];

            const formattedTime = `${hour}:${minute} ${period}`;

            field.onChange(formattedTime);

            setSelectedHour(hour);
            setSelectedMinute(minute);
            setSelectedPeriod(period as 'AM' | 'PM');
          }
        }, [field.value]);

        const handleTimeChange = (hour?: string, minute?: string, period?: 'AM' | 'PM') => {
          const newHour = hour || selectedHour;
          const newMinute = minute || selectedMinute;
          const newPeriod = period || selectedPeriod;
          const formattedTime = `${newHour}:${newMinute} ${newPeriod}`;

          field.onChange(formattedTime);

          setSelectedHour(newHour);
          setSelectedMinute(newMinute);
          setSelectedPeriod(newPeriod);
        };

        return (
          <FormItem className={formClass}>
            {label && (
              <FormLabel>
                {label} {isMandatory && <span className="text-red-500">*</span>}
              </FormLabel>
            )}

            <div className="flex">
              <CommonSelectCustom
                value={selectedHour}
                onChange={(v) => handleTimeChange(v, selectedMinute, selectedPeriod)}
                options={timeOptions}
                placeholder="hour"
                className="border-r-0 rounded-r-none w-full ps-4"
              />
              <CommonSelectCustom
                value={selectedMinute}
                onChange={(v) => handleTimeChange(selectedHour, v, selectedPeriod)}
                options={minuteOptions}
                placeholder="min"
                className="border-x-0 rounded-none w-full"
              />
              <CommonSelectCustom
                value={selectedPeriod}
                onChange={(v) => handleTimeChange(selectedHour, selectedMinute, v as 'AM' | 'PM')}
                options={periodOptions}
                placeholder="AM/PM"
                className="border-l-0 rounded-l-none w-full"
              />
            </div>

            <span className="text-xs font-medium text-destructive">{errorState?.error?.message}</span>
          </FormItem>
        );
      }}
    />
  );
};

export default TimePickerField;
