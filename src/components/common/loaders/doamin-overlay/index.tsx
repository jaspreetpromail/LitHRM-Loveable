import { Fragment } from 'react';
import Loader from '../loader';

interface DomainLoadingOverlayProps {
  message?: string;
}

const DomainLoadingOverlay = ({ message = 'Verifying domain, please wait...' }: DomainLoadingOverlayProps) => {
  return (
    <Fragment>
      <div className="fixed inset-0 z-50 bg-white/70 backdrop-blur-sm flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader />
          <p className="text-lg font-medium text-gray-700">{message}</p>
        </div>
      </div>
    </Fragment>
  );
};

export default DomainLoadingOverlay;
