import cn from '@/utils/cn';
import { Typography } from '../../common/typography';
import { SelectCustom, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select-custom';

type Item = Record<'value' | 'label', string>;

type FilterSelectProps = {
  options: Item[];
  placeholder: string;
  disabled?: boolean;
  iconPath?: string;
  className?: string;
  onChange?: (value: string) => void;
  title?: string;
};

const FilterSelect = ({
  options = [],
  placeholder,
  disabled,
  iconPath,
  onChange,
  className,
  title,
}: FilterSelectProps): JSX.Element => {
  return (
    <SelectCustom onValueChange={onChange} disabled={disabled}>
      <SelectTrigger disabled={disabled} className={cn('rounded-xl border-none w-80', className)}>
        <div className="flex items-center">
          {iconPath && <img src={iconPath} className="mr-2 size-5" />}
          <SelectValue placeholder={placeholder} />
        </div>
      </SelectTrigger>
      <SelectContent>
        {title && (
          <Typography variant="body-small" className="font-semibold pl-8 py-2">
            {title}
          </Typography>
        )}
        {options.length > 0 ? (
          options.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))
        ) : (
          <Typography variant="small">No item found</Typography>
        )}
      </SelectContent>
    </SelectCustom>
  );
};

export default FilterSelect;
