import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/taxarea';
import { InputHTMLAttributes } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

/**
 * Props for the TextField component.
 */
type TextFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  /**
   * Name of the field in react-hook-form.
   */
  name: TFieldName;
  /**
   * Control object from react-hook-form.
   */
  control: Control<TFieldValues>;
  /**
   * Label for the input field.
   */
  label?: string;
  /**
   * Placeholder text for the input field.
   */
  placeholder: string;
  /**
   * Type of input (e.g. text, email, password, etc.).
   */
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  /**
   * Boolean value indicating whether the component is disabled.
   */
  disabled?: boolean;
  /**
   * Source path value for the icon.
   */
  iconPath?: string;
  formClass?: string;
  rows?: number;
  minRows?: number;
  maxRows?: number;
  className?: string;
};

/**
 * A reusable component representing a text input field.
 * @param {TextFieldProps} props - The props for the TextField component.
 * @returns {JSX.Element} A JSX element representing the TextField component.
 */
const TextAreaField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  placeholder,
  className,
  disabled,
  iconPath,
  formClass,
  rows,
  minRows,
  maxRows,
}: TextFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={formClass}>
          {label && <FormLabel>{label}</FormLabel>}

          <FormControl className="w-full">
            <Textarea
              className="placeholder:text-xs text-xs"
              rows={rows}
              {...field}
              placeholder={placeholder}
              disabled={disabled}
              
            />
          </FormControl>

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextAreaField;
