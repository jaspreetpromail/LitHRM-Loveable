import { buttonVariants } from '@/components/ui/button';
import cn from '@/utils/cn';

type MonthProps = {
  selectedMonth?: string;
  onSelect: (month: string) => void;
  className?: string;
};

export function Month({ selectedMonth, onSelect, className }: MonthProps) {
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
              'w-10 h-8 px-2 py-3 hover:bg-primary hover:text-white flex items-center justify-center rounded-lg capitalize',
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

Month.displayName = 'Month';
export default Month;
