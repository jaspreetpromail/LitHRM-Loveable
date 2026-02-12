import { useState, useRef } from 'react';
import { FieldValues, FieldPath, Control } from 'react-hook-form';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import cn from '@/utils/cn';
import { Check, ChevronDown } from 'lucide-react';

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
 * A reusable component representing a select input (Combobox).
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
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [triggerWidth, setTriggerWidth] = useState<number | undefined>(undefined);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        const selectedItem = options.find((item) => item.value === field.value);

        return (
          <FormItem className="w-full">
            {label && (
              <FormLabel>
                {label} {isMandatory && <span className="text-red-500">*</span>}
              </FormLabel>
            )}
            <Popover
              open={open}
              onOpenChange={(newOpen) => {
                setOpen(newOpen);
                if (newOpen && triggerRef.current) {
                  setTriggerWidth(triggerRef.current.offsetWidth);
                }
              }}
            >
              <PopoverTrigger asChild>
                <FormControl>
                  <button
                    ref={triggerRef}
                    type="button"
                    role="combobox"
                    aria-expanded={open}
                    disabled={disabled}
                    className='flex h-10 gap-x-1 w-full items-center justify-between rounded-lg border border-input-border bg-white px-4 py-2 text-xs focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1'
                  >
                    <div className="flex items-center">
                      {iconPath && <img src={iconPath} className="mr-2 size-5" alt="" />}
                      <span>
                        {selectedItem ? selectedItem.label : placeholder}
                      </span>
                    </div>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </button>
                </FormControl>
              </PopoverTrigger>
              <PopoverContent className="p-0" align="start" style={{ width: triggerWidth ? `${triggerWidth}px` : undefined }}>
                <Command>
                  <CommandInput placeholder="Search..." className="h-9 text-xs text-gray-900" />
                  <CommandList>
                    <CommandEmpty>No item found.</CommandEmpty>
                    <CommandGroup>
                      {options.map((item) => (
                        <CommandItem
                          key={item.value}
                          value={`${item.label} ${item.value}`}
                          onSelect={() => {
                            field.onChange(item.value);
                            if (onChange) onChange(item.value);
                            setOpen(false);
                          }}
                          className="text-xs"
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              field.value === item.value ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {item.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
};

export default SelectField;
