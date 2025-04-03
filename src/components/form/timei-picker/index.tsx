import { Button } from '@/components/ui/button';
import { FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState } from 'react';
import { Control, FieldPath, FieldValues, useForm } from 'react-hook-form';
import cn from '@/utils/cn';
import CommonSelect from '@/components/common/select-option';
import CommonSelectCustom from '@/components/common/select-option/custom-select';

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
  const [isOpen, setIsOpen] = useState(false);
  const [selectedHour, setSelectedHour] = useState<string>('');
  const [selectedMinute, setSelectedMinute] = useState<string>('');
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');
  const timeOptions = [...Array(12).keys()].map((h) => ({ label: String(h + 1), value: String(h + 1) }));
  const minuteOptions = [...Array(60).keys()].map((m) => ({ label: m < 10 ? `0${m}` : String(m), value: String(m) }));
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
        const handleTimeChange = (hour?: string, minute?: string, period?: 'AM' | 'PM') => {
          const newHour = hour || selectedHour;
          const newMinute = minute || selectedMinute;
          const newPeriod = period || selectedPeriod;
          const formattedTime = `${newHour}:${newMinute} ${newPeriod}`;
          field.onChange(name, formattedTime);

          setSelectedHour(newHour);
          setSelectedMinute(newMinute);
          setSelectedPeriod(newPeriod);
          setIsOpen(false);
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
              />
              <CommonSelectCustom
                value={selectedMinute}
                onChange={(v) => handleTimeChange(selectedHour, v, selectedPeriod)}
                options={minuteOptions}
                placeholder="mint"
              />
              <CommonSelectCustom
                value={selectedPeriod}
                onChange={(v) => handleTimeChange(selectedHour, selectedMinute, v as 'AM' | 'PM')}
                options={periodOptions}
                placeholder="am"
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
