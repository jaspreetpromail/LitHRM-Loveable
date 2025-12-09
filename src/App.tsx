import { ErrorBoundary as ReactErrorBoundry } from 'react-error-boundary';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { fallbackRender } from './features/errors/error-boundary.page';
import DomainVerification from './features/shared/verfication';
import Routing from './routes';

function App() {
  return (
    <ReactErrorBoundry fallbackRender={fallbackRender}>
      <HelmetProvider>
         {/* <DomainVerification>  */}
          <Routing />
          <Toaster
            toastOptions={{
              duration: 2000,
              position: 'bottom-right',
              style: { fontSize: '13px', fontWeight: 'normal' },
            }}
          />
         {/* </DomainVerification>  */}
      </HelmetProvider>
    </ReactErrorBoundry>
  );
}

export default App;
