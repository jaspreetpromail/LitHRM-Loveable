import { useState } from 'react';
import { FieldValues, FieldPath, Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import cn from '@/utils/cn';
import { Typography } from '../../common/typography';
import { Search } from 'lucide-react';

/**
 * Type for items displayed in the dropdown list.
 */
type Item = Record<'value' | 'label', string>;

/**
 * Props for the SelectField component.
 */
type SelectFieldProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  /**
   * Name of the field in react-hook-form.
   */
  name: TFieldName;
  /**
   * Control object from react-hook-form.
   */
  control: Control<TFieldValues>;
  /**
   * Label for the select field.
   */
  label?: string;
  /**
   * Array of items to be displayed in the dropdown list.
   */
  options: Item[];
  /**
   * Placeholder text displayed in the input field when it's empty.
   */
  placeholder: string;
  /**
   * Boolean value indicating whether the component is disabled.
   */
  disabled?: boolean;
  /**
   * Source path value for the icon.
   */
  iconPath?: string;
  onChange?: (value: string) => void;
  isMandatory?: boolean;
};

/**
 * A reusable component representing a select input.
 * @param {SelectFieldProps} props - The props for the SelectField component.
 * @returns {JSX.Element} A JSX element representing the SelectField component.
 */
const SelectField = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  options = [],
  placeholder,
  disabled,
  iconPath,
  onChange,
  isMandatory,
}: SelectFieldProps<TFieldValues, TFieldName>): JSX.Element => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOptions = options.filter((item) =>
    item.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        return (
          <FormItem className="w-full">
            {label && (
              <FormLabel>
                {label} {isMandatory && <span className="text-red-500">*</span>}
              </FormLabel>
            )}
            <Select
              onValueChange={(value) => {
                field.onChange(value);
                if (typeof onChange === 'function') {
                  onChange(value);
                }
              }}
              defaultValue={field.value}
              value={field.value}
              disabled={disabled}
              onOpenChange={(open) => {
                if (!open) {
                  setSearchTerm('');
                }
              }}
            >
              <FormControl>
                <SelectTrigger disabled={disabled} className={cn(!field.value && '')}>
                  <div className="flex items-center">
                    {iconPath && <img src={iconPath} className="mr-2 size-5" />}
                    <SelectValue placeholder={placeholder} />
                  </div>
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                <div className="p-2 sticky top-0 bg-popover z-10 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="h-8 text-xs border px-8 py-2 focus-visible:ring-0"
                    onKeyDown={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    autoFocus
                  />
                </div>
                {filteredOptions.length > 0 ? (
                  filteredOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))
                ) : (
                  <Typography variant="small" className="p-2 text-center text-muted-foreground w-full block">No item found</Typography>
                )}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default SelectField;
