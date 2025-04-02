import React, { InputHTMLAttributes } from 'react';
import { FieldValues, FieldPath, Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/cn';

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
  className?: string;
  formClass?: string;
  isMandatory?: boolean;
  lettersOnly?: boolean;
  /**
   * Maximum length for number inputs.
   */
  maxLength?: number;
  max?: number;
} & InputHTMLAttributes<HTMLInputElement>;

/**
 * A reusable component representing a text input field.
 * @param {TextFieldProps} props - The props for the TextField component.
 * @returns {JSX.Element} A JSX element representing the TextField component.
 */
const TextField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  placeholder,
  type = 'text',
  disabled,
  iconPath,
  className,
  maxLength,
  isMandatory,
  formClass,
  max,
  lettersOnly,
  ...rest
}: TextFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  /**
   * Handles max length for number input
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, fieldChange: (value: any) => void) => {
    let newValue = e.target.value;
  
    if (maxLength && newValue.length > maxLength) {
      newValue = newValue.slice(0, maxLength);
    }
  
    if (type === 'number' && !/^\d*$/.test(newValue)) {
      return;
    }
  
    if (lettersOnly && type === 'text' && !/^[A-Za-z\s]*$/.test(newValue)) {
      return;
    }
  
    fieldChange(type === 'number' ? parseInt(newValue) : newValue);
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={formClass}>
          {label && (
            <FormLabel>
              {' '}
              {label} {isMandatory && <span className="text-red-500">*</span>}{' '}
            </FormLabel>
          )}
          <div
            className={cn(
              'h-10 flex items-center bg-white border border-input-border rounded-lg',
              iconPath ? 'px-4' : 'px-4',
              disabled && 'opacity-70',
              className,
            )}
          >
            {iconPath && (
              <div className="pr-2">
                <img src={iconPath} alt={`${label} icon`} className="size-6" />
              </div>
            )}
            <FormControl className="w-full">
              <Input
                {...field}
                type={type}
                placeholder={placeholder}
                disabled={disabled}
                onChange={(e) => handleChange(e, field.onChange)}
                max={max}
                pattern="[A-Za-z]+"
                {...rest}
              />
            </FormControl>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextField;
