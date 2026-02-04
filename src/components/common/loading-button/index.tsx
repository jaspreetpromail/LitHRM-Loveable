import { Button, ButtonProps } from '@/components/ui/button';
import { useLoadingStore } from '@/stores/loading';
import cn from '@/utils/cn';

interface LoadingButtonProps extends ButtonProps {
  isLoading?: boolean;
}

const LoadingButton = ({ children, className, disabled = false, isLoading, onClick, ...props }: LoadingButtonProps) => {
  const loading = useLoadingStore((state) => state.requestLoading);
  return (
    <Button
      variant={'default'}
      disabled={loading || isLoading || disabled}
      onClick={onClick}
      className={cn('rounded-lg', className)}
      {...props}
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
