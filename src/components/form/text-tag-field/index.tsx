import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface TextTagFieldProps {
  name: string;
  value: string; 
  onChange: (value: string) => void;
  placeholder?: string;
  isMandatory?: boolean;
  error?: string;
  classname?: string;
}

const TextTagField: React.FC<TextTagFieldProps> = ({
  name,
  value,
  onChange,
  classname = '',
  placeholder,
  isMandatory = false,
  error,
}) => {
  const [tags, setTags] = useState<string[]>(value.split(' ').filter(Boolean));
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === ' ' && inputValue.trim()) {
      e.preventDefault();
      const newTags = [...tags, inputValue.trim()];
      setTags(newTags);
      setInputValue('');
      onChange(newTags.join(' '));
    }
  };

  const handleRemoveTag = (indexToRemove: number) => {
    const newTags = tags.filter((_, index) => index !== indexToRemove);
    setTags(newTags);
    onChange(newTags.join(' '));
  };

  useEffect(() => {
    setTags(value.split(' ').filter(Boolean));
  }, [value]);

  return (
    <div className={`w-full ${classname}`}>
      <div
        className={`flex flex-wrap items-center gap-1 min-h-10 px-3 py-2 border border-input-border rounded-lg transition-colors ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      >
        {tags.map((tag, index) => (
          <span
            key={index}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-white border border-gray-300 rounded"
          >
            {tag}
            <button
              type="button"
              onClick={() => handleRemoveTag(index)}
              className="text-black transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[80px] text-xs outline-none border-none bg-transparent placeholder:text-gray-800"
        />
      </div>
      {isMandatory && tags.length === 0 && error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default TextTagField;
