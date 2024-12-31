import React, { InputHTMLAttributes } from 'react';
import { FieldValues, FieldPath, Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import cn from '@/utils/cn';
import { useToggle } from '@/hooks';
import eyeIcon from '@/assets/images/ic_eye.svg';
import eyeOff from '@/assets/images/eye-off.svg';
/**
 * Props for the AuthTextField component.
 */
type AuthTextFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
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
  iconRight?: string;
};

/**
 * A reusable component representing a text input field.
 * @param {AuthTextFieldProps} props - The props for the AuthTextField component.
 * @returns {JSX.Element} A JSX element representing the AuthTextField component.
 */
const AuthTextField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  placeholder,
  type = 'text',
  disabled,
  iconPath,
  iconRight,
}: AuthTextFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [value, toggle] = useToggle();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel className="text-[#9E9D9D] ">{label}</FormLabel>}
          <div
            className={cn(
              'h-10 flex items-center bg-white border-b border-input-border',
              iconPath && name === 'password' ? 'px-0' : iconPath && name !== 'password' ? 'pl-0 pr-4' : 'px-4',
              disabled && 'opacity-70',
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
                type={type === 'password' ? (value ? 'text' : 'password') : type}
                placeholder={placeholder}
                disabled={disabled}
              />
            </FormControl>
            {name === 'password' && (
              <div onClick={toggle} className="px-2">
                <img src={value ? eyeIcon : eyeOff} alt={`${label} icon`} className="size-6" />
              </div>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default AuthTextField;
