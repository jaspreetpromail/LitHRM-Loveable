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
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  placeholder: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  disabled?: boolean;
  iconPath?: string;
  icon?: React.ReactNode;
  iconRight?: string;
  isMandatory?: boolean;
};

/**
 * A reusable component representing  a text input field.
 */
const TextFields = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  placeholder,
  type = 'text',
  disabled,
  iconPath,
  icon,
  iconRight,
  isMandatory,
}: AuthTextFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [isVisible, toggleVisibility] = useToggle();
  const isPasswordField = name === 'password' || name === 'confirmPassword';

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-[#9fa1a2]">
              {label} {isMandatory && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <div
            className={cn(
              'h-10 flex items-center bg-white border shadow-sm border-gray-200 rounded-lg px-4',
              disabled && 'opacity-70',
            )}
          >
            {iconPath && (
              <div className="pr-2">
                <img src={iconPath} alt={`${label} icon`} className="size-6" />
              </div>
            )}
            {icon && (
              <div className="pr-2 flex items-center">
                {icon}
              </div>
            )}
            <FormControl className="w-full">
              <Input
                {...field}
                type={isPasswordField ? (isVisible ? 'text' : 'password') : type}
                placeholder={placeholder}
                disabled={disabled}
                className="placeholder:text-gray-400"
              />
            </FormControl>
            {isPasswordField && (
              <div onClick={toggleVisibility} className="px-2 cursor-pointer">
                <img src={isVisible ? eyeIcon : eyeOff} alt="Toggle visibility" className="size-6" />
              </div>
            )}
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export default TextFields;
