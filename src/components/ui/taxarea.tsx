import cn from '@/utils/cn';
import * as React from 'react';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  ({ className, rows = 1, onInput, ...props }, ref) => {
    const innerRef = React.useRef<HTMLTextAreaElement | null>(null);

    // Combine forwarded ref with internal ref
    const combinedRef = (node: HTMLTextAreaElement) => {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
      }
      innerRef.current = node;
    };

    // Auto-resize logic
    const autoResize = () => {
      const el = innerRef.current;
      if (el) {
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
      }
    };

    React.useEffect(() => {
      autoResize(); // on mount
    }, []);

    return (
      <textarea
        {...props}
        ref={combinedRef}
        rows={rows}
        onInput={(e) => {
          autoResize();
          onInput?.(e);
        }}
        className={cn(
          'flex w-full no-scrollbar resize-none focus:outline-none rounded-md border border-input-border bg-transparent px-3 py-2 text-base shadow-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
      />
    );
  }
);

Textarea.displayName = 'Textarea';

export { Textarea };
