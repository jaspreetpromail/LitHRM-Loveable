import cn from '@/utils/cn';
import * as React from 'react';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, rows, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex w-full no-scrollbar focus:outline-none rounded-md border border-input-border bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50  ',
          className,
        )}
        ref={ref}
        rows={rows}
        {...props}
      />
    );
  },
);
Textarea.displayName = 'Textarea';

export { Textarea };
