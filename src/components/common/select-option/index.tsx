import React from 'react';
import { X, ListFilter } from 'lucide-react';
import { SelectCustom, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select-custom';

interface CommonSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  placeholder?: string;
  disabled?: boolean;
  clearable?: boolean;
}

const CommonSelect: React.FC<CommonSelectProps> = ({
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  disabled = false,
  clearable = false,
}) => {
  const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <SelectCustom value={value} onValueChange={onChange} disabled={disabled}>
      <SelectTrigger className="w-full border-none px-4 text-[#B3B8BD]">
        <div className="flex items-center justify-center rounded-lg px-0 bg-whitesmoke">
          {clearable && value ? (
            <button type="button" onClick={handleClear}>
              <X className="size-4 mr-2" />
            </button>
          ) : (
            <ListFilter className="size-4 mr-2" color="#B3B8BD" />
          )}
        </div>
        <SelectValue placeholder={placeholder} className="text-[#B3B8BD]" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectCustom>
  );
};

export default CommonSelect;
