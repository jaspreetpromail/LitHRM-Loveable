import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import cn from '@/utils/cn';
import { CheckIcon, X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { Control, ControllerRenderProps, FieldPath, FieldValues } from 'react-hook-form';

type Item = Record<'value' | 'label', string>;

type MultiSelectProps<TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>> = {
  name: TFieldName;
  control: Control<TFieldValues>;
  label?: string;
  placeholder: string;
  items: Item[];
  disabled?: boolean;
  onChange?: (value: string[]) => void;
  isMandatory?: boolean;
};

const MultiSelectTags = <TFieldValues extends FieldValues, TFieldName extends FieldPath<TFieldValues>>({
  name,
  control,
  label,
  placeholder,
  items,
  disabled,
  onChange,
  isMandatory = false,
}: MultiSelectProps<TFieldValues, TFieldName>): JSX.Element => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const getPopoverWidth = () => buttonRef.current?.offsetWidth || 'auto';

  const handleSelectOption = (
    value: string,
    selectedValues: string[],
    field: ControllerRenderProps<TFieldValues, TFieldName>,
  ) => {
    const selectedValuesArray = Array.isArray(selectedValues) ? selectedValues : [];
    const newValue = selectedValuesArray.includes(value)
      ? selectedValuesArray.filter((v) => v !== value)
      : [...selectedValuesArray, value];

    onChange?.(newValue);
    field.onChange(newValue);
  };

  const handleUnselect = useCallback((value: string, field: ControllerRenderProps<TFieldValues, TFieldName>) => {
    const newValues = field.value?.filter((val: string) => val !== value) || [];
    field.onChange(newValues);
  }, []);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <FormItem>
          {label && (
            <FormLabel>
              {label} {isMandatory && <span className="text-red-500">*</span>}
            </FormLabel>
          )}
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <FormControl>
                <Button
                  ref={buttonRef}
                  variant="outline"
                  role="combobox"
                  type="button"
                  disabled={disabled}
                  className={cn(
                    'text-current w-full justify-between rounded-lg px-4 border border-input-border',
                    field.value?.length === 0 && 'text-input-placeholder',
                    field.value?.length > 0 ? 'h-auto' : 'h-10',
                  )}
                >
                  {field.value?.length > 0 ? (
                    <div className="text-current py-2 w-full flex gap-1 whitespace-normal overflow-y-scroll flex-wrap text-start h-auto no-scrollbar">
                      {field?.value?.slice(0, 4).map((selectedValue: string) => {
                        const selectedItem = items.find((item) => item.value === selectedValue);
                        if (!selectedItem) return null;
                        return (
                          <div key={selectedItem.value} className="flex items-center border rounded-md p-1 h-min">
                            <span className="text-xs"> {selectedItem.label} </span>
                            <div
                              className="ml-1 rounded-full focus:ring-2 focus:ring-ring focus:ring-offset-2"
                              onKeyDown={(e) => e.key === 'Enter' && handleUnselect(selectedItem.value, field)}
                              onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                              onClick={(e) => {
                                handleUnselect(selectedItem.value, field);
                                e.preventDefault();
                                e.stopPropagation();
                              }}
                            >
                              <X className="h-3 w-3" />
                            </div>
                          </div>
                        );
                      })}
                      {field.value?.length > 4 && (
                        <div className="flex items-center border rounded-md p-1 h-min bg-gray-100">
                          <span className="text-xs font-medium">+{field.value.length - 4} more</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <Typography variant="small" className="text-input-placeholder">
                      {placeholder}
                    </Typography>
                  )}
                  {/* <ChevronDownIcon
                    className={cn(
                      'size-4 shrink-0',
                      field.value?.length > 0 ? 'text-current' : 'text-input-placeholder',
                    )}
                  /> */}
                </Button>
              </FormControl>
            </PopoverTrigger>
            <FormMessage>{fieldState.error?.message}</FormMessage>
            <PopoverContent className="p-0 box-shadow" style={{ width: getPopoverWidth() }}>
              {items.length > 0 ? (
                <Command>
                  <CommandInput placeholder="Search..." className="h-9 text-xs" />
                  <CommandList>
                    <CommandEmpty>No {name} found.</CommandEmpty>
                    <CommandGroup
                      className="max-h-60 flex flex-col overflow-x-auto overflow-y-scroll no-scrollbar"
                      onWheel={(e) => e.stopPropagation()}
                    >
                      {items.map((option) => (
                        <CommandItem
                          key={option.value}
                          value={option.label}
                          onSelect={(e) => {
                            handleSelectOption(option.value, field.value, field);
                          }}
                          className="text-xs"
                        >
                          {option.label}
                          <CheckIcon
                            className={cn(
                              'ml-auto h-4 w-4',
                              field.value?.includes(option.value) ? 'opacity-100' : 'opacity-0',
                            )}
                          />
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              ) : (
                <div className="py-6 text-center text-sm">
                  <Typography variant="small">No {name} found.</Typography>
                </div>
              )}
            </PopoverContent>
          </Popover>
        </FormItem>
      )}
    />
  );
};

export default MultiSelectTags;
