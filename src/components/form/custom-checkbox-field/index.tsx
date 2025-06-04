import { Checkbox } from '@/components/ui/checkbox';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import cn from '@/utils/cn';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

type CheckboxFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  disabled?: boolean;
  isMandatory?: boolean;
  className?: string;
  formClass?: string;
  onChange?: () => void;
  value: string; // Required: the string to toggle in array
};

const CustomOptionsCheckboxField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  disabled,
  isMandatory,
  className,
  formClass,
  value,
  onChange,
}: CheckboxFieldProps<TFieldValues, TFieldName>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const currentArray: string[] = field.value || [];
        const isChecked = currentArray.includes(value);

        return (
          <FormItem className={formClass}>
            <div className={cn('flex items-center space-x-2', className)}>
              <FormControl>
                <Checkbox
                  checked={isChecked}
                  onChange={onChange}
                  onCheckedChange={(checked) => {
                    const updated = checked ? [...currentArray, value] : currentArray.filter((v) => v !== value);

                    field.onChange(updated);
                  }}
                  disabled={disabled}
                />
              </FormControl>
              {label && (
                <FormLabel className="text-sm">
                  {label}
                  {isMandatory && <span className="text-red-500 ml-1">*</span>}
                </FormLabel>
              )}
            </div>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default CustomOptionsCheckboxField;
