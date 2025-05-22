import React, { InputHTMLAttributes } from 'react';
import { FieldValues, FieldPath, Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/cn';
import { Textarea } from '@/components/ui/taxarea';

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

  disabled,
  iconPath,
  formClass,
  rows,
}: TextFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={formClass}>
          {label && <FormLabel>{label}</FormLabel>}
          <div className={cn('flex items-center rounded-lg focus:outline-none no-scrollbar', disabled && 'opacity-70')}>
            <FormControl className="w-full">
              <Textarea
                className="placeholder:text-xs text-xs"
                rows={rows}
                {...field}
                placeholder={placeholder}
                disabled={disabled}
              />
            </FormControl>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextAreaField;
