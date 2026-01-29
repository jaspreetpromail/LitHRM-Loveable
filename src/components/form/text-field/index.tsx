import React, { InputHTMLAttributes, ReactElement } from 'react';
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
  alphaNumericOnly?: boolean;
  numericOnly?: boolean;
  /**
   * Maximum length for number inputs.
   */
  maxLength?: number;
  max?: number;
  icon?: ReactElement;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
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
  lettersOnly = false,
  alphaNumericOnly = false,
  numericOnly = false,
  icon,
  prefix,
  suffix,
  ...rest
}: TextFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  /**
   * Handles max length for number input
   */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, fieldChange: (value: any) => void) => {
    let newValue = e.target.value;

    if (type === 'number') {
      // Allow only numbers and decimal points
      if (!/^\d*\.?\d*$/.test(newValue)) {
        return;
      }

      if (maxLength) {
        if (newValue.includes('.')) {
          const [integerPart, decimalPart] = newValue.split('.');
          if (decimalPart.length > maxLength) {
            newValue = `${integerPart}.${decimalPart.slice(0, maxLength)}`;
          }
        } else {
          if (newValue.length > maxLength) {
            newValue = newValue.slice(0, maxLength);
          }
        }
      }
    }

    if (lettersOnly && type === 'text') {
      if (!/^[A-Za-z\s]*$/.test(newValue)) {
        return;
      }
    }

    if (alphaNumericOnly && type === 'text') {
      if (!/^[a-zA-Z0-9]*$/.test(newValue)) {
        return;
      }
    }

    if (numericOnly && type === 'text') {
      if (!/^\d*$/.test(newValue)) {
        return;
      }
    }

    if (type === 'text' && maxLength) {
      if (newValue.length > maxLength) {
        newValue = newValue.slice(0, maxLength);
      }
    }

    fieldChange(type === 'number' ? (newValue ? parseFloat(newValue) : '') : newValue);
  };

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={formClass}>
          {label && (
            <FormLabel>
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
            {icon ? <>{icon}</> : ''}
            {prefix && (
              <div className="pr-2 text-muted-foreground text-xs whitespace-nowrap select-none">
                {prefix}
              </div>
            )}
            <FormControl className="flex-1">
              <Input
                {...field}
                type={type}
                placeholder={placeholder}
                disabled={disabled}
                onChange={(e) => handleChange(e, field.onChange)}
                max={max}
                {...rest}
              />
            </FormControl>
            {suffix && (
              <div className="pl-2 text-muted-foreground text-xs whitespace-nowrap select-none">
                {suffix}
              </div>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextField;
