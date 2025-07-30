import { useEffect, useState } from 'react';

import { ErrorBoundary as ReactErrorBoundry } from 'react-error-boundary';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import Routing from './routes';
import { fallbackRender } from './features/errors/error-boundary.page';
import { get } from '@/http/generic-api';
import { CloudCog } from 'lucide-react';
import { useVerificationStore } from './stores/verfication';
import DomainNotFound from './features/errors/domain-not-found';
import DomainLoadingOverlay from './components/common/loaders/doamin-overlay';

function App() {
  const { isVerfied, setIsVerfying } = useVerificationStore();
  const [isloading, setIsLoading] = useState(true);

  const verification = async () => {
    try {
      setIsLoading(true);
      const response = await get<{ isVerified: boolean }>('domains', {});
      console.log(response);
      if (response) {
        setIsVerfying(response.isVerified);
      }
    } catch (error) {
      console.error('Failed to load theme customization:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // useEffect(() => {
  //   verification();
  // }, []);

  return (
    <ReactErrorBoundry fallbackRender={fallbackRender}>
      <HelmetProvider>
        {/* {isloading ? <DomainLoadingOverlay /> : isVerfied ? <Routing /> : <DomainNotFound />} */}
        <Routing />
        <Toaster
          toastOptions={{
            duration: 2000,
            position: 'bottom-right',
            style: { fontSize: '13px', fontWeight: 'normal' },
          }}
        />
      </HelmetProvider>
    </ReactErrorBoundry>
  );
}

export default App;
