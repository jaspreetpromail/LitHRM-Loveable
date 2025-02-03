import { FormControl } from '@/components/ui/form';
import { Textarea } from '@/components/ui/taxarea';
import cn from '@/utils/cn';
import React from 'react';
import { FieldValues } from 'react-hook-form';
type FormTextAreaProps = {
  icon?: React.ReactNode;
  placeholder: string;
  field: FieldValues;
  disabled?: boolean;
  className?: string;
};
const FormTextArea: React.FC<FormTextAreaProps> = ({ icon, placeholder, field, disabled, className }) => {
  return (
    <div className={cn('flex items-center bg-accent rounded-lg border border-border')}>
      {icon && <div className={cn('text-primary mx-2', disabled && 'opacity-50')}>{icon}</div>}
      <FormControl className="w-full">
        <Textarea
          placeholder={placeholder}
          {...field}
          className={cn('w-full border', icon ? 'px-0' : 'px-3', className)}
          disabled={disabled}
        />
      </FormControl>
    </div>
  );
};
export default FormTextArea;