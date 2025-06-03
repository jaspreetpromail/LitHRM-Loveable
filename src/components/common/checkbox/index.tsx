import { Checkbox } from '@/components/ui/checkbox';
import { FormControl, FormItem, FormLabel } from '@/components/ui/form';
import cn from '@/utils/cn';

type CustomCheckboxProps = {
  label?: string;
  disabled?: boolean;
  isMandatory?: boolean;
  className?: string;
  formClass?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

const CustomCheckbox = ({
  label,
  disabled,
  isMandatory,
  className,
  formClass,
  checked,
  onCheckedChange,
}: CustomCheckboxProps): JSX.Element => {
  return (
    <FormItem className={formClass}>
      <div className={cn('flex items-center space-x-2', className)}>
        <FormControl>
          <Checkbox checked={checked} onCheckedChange={onCheckedChange} disabled={disabled} />
        </FormControl>
        {label && (
          <FormLabel className="text-sm">
            {label}
            {isMandatory && <span className="text-red-500 ml-1">*</span>}
          </FormLabel>
        )}
      </div>
    </FormItem>
  );
};

export default CustomCheckbox;
