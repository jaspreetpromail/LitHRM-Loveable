import { Checkbox } from '@/components/ui/checkbox';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import cn from '@/utils/cn';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

/**
 * Props for the CheckboxField component.
 */
type CheckboxFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  /**
   * Name of the field in react-hook-form.
   */
  name: TFieldName;
  /**
   * Control object from react-hook-form.
   */
  control: Control<TFieldValues>;
  /**
   * Label for the checkbox.
   */
  label?: string;
  /**
   * Boolean indicating if the checkbox is disabled.
   */
  disabled?: boolean;
  /**
   * Boolean value indicating whether the component is required.
   */
  isMandatory?: boolean;
  /**
   * Class name for outer wrapper.
   */
  className?: string;
  formClass?: string;
};

/**
 * A reusable component representing a checkbox input field.
 * @param {CheckboxFieldProps} props - The props for the CheckboxField component.
 * @returns {JSX.Element} A JSX element representing the CheckboxField component.
 */
const CheckboxField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  disabled,
  isMandatory,
  className,
  formClass,
}: CheckboxFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={formClass}>
          <div className={cn('flex items-center space-x-2', className)}>
            <FormControl>
              <Checkbox checked={field.value} onCheckedChange={field.onChange} disabled={disabled} />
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
      )}
    />
  );
};

export default CheckboxField;
