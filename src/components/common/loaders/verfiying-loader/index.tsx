import { useRefetchPermissions } from '@/hooks/permissions';
import { Loader2Icon } from 'lucide-react';
import { LoaderIcon } from 'lucide-react';
import { Loader, Loader2 } from 'lucide-react';
import { Fragment } from 'react';

interface DomainLoadingOverlayProps {
  message?: string;
}

const LoadingOverlay = ({ message = 'Verifying domain, please wait...' }: DomainLoadingOverlayProps) => {
  const { loading } = useRefetchPermissions();

  if (!loading) {
    return;
  }

  return ( 
    <Fragment>
      <div className="fixed inset-0 z-50 bg-white/70 backdrop-blur-sm flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="animate-spin" size={60} />
          <p className="text-lg font-medium text-gray-700">{message}</p>
        </div>
      </div>
    </Fragment>
  );
};

export default LoadingOverlay;
