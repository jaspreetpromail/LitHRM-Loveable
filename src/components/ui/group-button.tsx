import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import cn from '@/utils/cn';
import { Button } from '@/components/ui/button';

const groupButtonVariants = cva('inline-flex rounded-lg overflow-hidden', {
    variants: {
        variant: {
            default: 'border border-primary',
            outline: 'border border-gray-300',
        },
        size: {
            sm: 'text-sm',
            md: 'text-base',
            lg: 'text-lg',
        },
    },
    defaultVariants: {
        variant: 'default',
        size: 'md',
    },
});

export interface GroupButtonProps
    extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'>,
    VariantProps<typeof groupButtonVariants> {
    options: { label: string; value: string }[];
    selectedValue: string;
    onChange: (value: string) => void;
}

const GroupButton = React.forwardRef<HTMLDivElement, GroupButtonProps>(
    ({ options, selectedValue, onChange, className, variant, size, ...props }, ref) => {
        return (
            <div ref={ref} className={cn(groupButtonVariants({ variant, size, className }))} {...props}>
                {options.map((option, index) => (
                    <Button
                    type='button'
                        key={option.value}
                        variant={selectedValue === option.value ? 'primary' : 'outline'}
                        size={size === 'lg' ? 'lg' : size === 'sm' ? 'sm' : 'default'}
                        className={cn(
                            'rounded-none',
                            index === 0 && 'rounded-l-lg',
                            index === options.length - 1 && 'rounded-r-lg'
                        )}
                        onClick={() => onChange(option.value)}
                    >
                        {option.label}
                    </Button>
                ))}
            </div>
        );
    }
);

GroupButton.displayName = 'GroupButton';

export { GroupButton };
