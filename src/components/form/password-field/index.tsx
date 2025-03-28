import eyeOff from '@/assets/images/eye-off.svg';
import eyeIcon from '@/assets/images/ic_eye.svg';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToggle } from '@/hooks';
import cn from '@/utils/cn';
import { InputHTMLAttributes } from 'react';
import { Control, FieldPath, FieldValues } from 'react-hook-form';

/**
 * Props for the AuthTextField component.
 */
type PasswordFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  placeholder: string;
  type?: InputHTMLAttributes<HTMLInputElement>['type'];
  disabled?: boolean;
  iconPath?: string;
  iconRight?: string;
  isMandatory?: boolean;
};

/**
 * A reusable component representing a text input field.
 */
const PasswordField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  placeholder,
  type = 'text',
  disabled,
  iconPath,
  iconRight,
  isMandatory,
}: PasswordFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [isVisible, toggleVisibility] = useToggle();
  const isPasswordField = name === 'password' || name === 'confirmPassword' || name === 'oldPassword';

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && (
            <FormLabel className="text-[#9E9D9D]">
              {label} {isMandatory && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <div
            className={cn(
              'h-10 flex items-center bg-white border border-input-border rounded-lg px-4',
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
                type={isPasswordField ? (isVisible ? 'text' : 'password') : type}
                placeholder={placeholder}
                disabled={disabled}
              />
            </FormControl>
            {isPasswordField && (
              <div onClick={toggleVisibility} className="ps-2 cursor-pointer">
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

export default PasswordField;
