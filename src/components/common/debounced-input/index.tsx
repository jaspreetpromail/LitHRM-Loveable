import React, { useCallback, useState } from 'react';
import { debounce } from 'lodash';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import cn from '@/utils/cn';

type DebouncedSearchInputProps = {
  onSearch: (value: string) => void;
  value: string;
  className?: string;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
};

const DebouncedSearchInput: React.FC<DebouncedSearchInputProps> = ({
  value,
  onSearch,
  placeholder = 'Search...',
  type = 'text',
  className,
  disabled = false,
}) => {
  const [input, setInput] = useState(value ?? '');

  const debouncedSearch = useCallback(
    debounce((searchValue: string) => {
      onSearch(searchValue);
    }, 500),
    [onSearch],
  );
 
  // Allowed: letters, numbers, @ . + - _
  const allowedPattern = /^[a-zA-Z0-9@.\-_ ]*$/;
  

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    if (allowedPattern.test(value)) {
      setInput(value);
      debouncedSearch(value);
    }
  };

  // const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
  //   if (e.key === ' ') {
  //     e.preventDefault();
  //   }
  // };

  return (
    <div className={cn('flex items-center bg-white rounded-xl', className)}>
      <Input
        disabled={disabled}
        type={type}
        placeholder={placeholder}
        value={input}
        // onKeyDown={handleKeyDown}
        onChange={handleChange}
        className="h-10 w-full rounded-xl border-none pl-4 placeholder:text-basic"
      />
      <Search className="mx-4" stroke="#B3B8BD" />
    </div>
  );
};

export default DebouncedSearchInput;
