import { Button } from '@/components/ui/button';
import { useLoadingStore } from '@/stores/loading';
import cn from '@/utils/cn';

interface LoadingButtonProps {
  children: string;
  className?: string;
  disabled?: boolean;
  isLoading?: boolean;
  onClick?: (event: React.FormEvent) => Promise<void>;
}

const LoadingButton = ({ children, className, disabled = false, isLoading, onClick }: LoadingButtonProps) => {
  const loading = useLoadingStore((state) => state.requestLoading);
  return (
    <Button
      variant={'default'}
      disabled={loading || isLoading || disabled}
      onClick={onClick}
      className={cn('rounded-lg', className)}
    >
      {children}
      <span
        className={cn({
          'ml-2 w-5 h-5 border-2 border-white border-transparent border-b-white rounded-full inline-block animate-spin':
            isLoading || loading,
        })}
      />
    </Button>
  );
};

export default LoadingButton;
