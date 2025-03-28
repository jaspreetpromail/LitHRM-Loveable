import { buttonVariants } from '@/components/ui/button';
import cn from '@/utils/cn';

type MonthPickerProps = {
  selectedMonth?: string;
  onSelect: (month: string) => void;
  className?: string;
};

export function MonthPicker({ selectedMonth, onSelect, className }: MonthPickerProps) {
  const months = [
    'january',
    'february',
    'march',
    'april',
    'may',
    'june',
    'july',
    'august',
    'september',
    'october',
    'november',
    'december',
  ];

  return (
    <div className={cn('p-3', className)}>
      <div className="grid grid-cols-4 gap-4">
        {months.map((month) => (
          <button
            key={month}
            onClick={() => onSelect(month)}
            className={cn(
              buttonVariants({ variant: 'ghost' }),
              'w-10 h-10 p-5 flex items-center justify-center rounded-xl capitalize',
              {
                'bg-primary text-white': selectedMonth === month,
              },
            )}
          >
            {month.slice(0, 3)}
          </button>
        ))}
      </div>
    </div>
  );
}

MonthPicker.displayName = 'MonthPicker';
export default MonthPicker;
