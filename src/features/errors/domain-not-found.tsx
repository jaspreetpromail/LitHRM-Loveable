import SEO from '@/components/common/seo';
import { Fragment } from 'react';
import { AlertTriangle } from 'lucide-react'; // optional: lucide icon for warning

const DomainNotFound = () => {
  return (
    <Fragment>
      <SEO
        title="Domain Not Found or Not Verified"
        description="The requested domain was not found or is not verified"
        name="Project"
        type="webapp"
      />
      <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
        <div className="bg-white shadow-xl rounded-xl p-8 max-w-md w-full text-center space-y-6 border border-gray-200">
          <div className="flex justify-center">
            <div className="bg-red-100 text-red-600 p-4 rounded-full">
              <AlertTriangle className="w-8 h-8" />
            </div>
          </div>
          <h1 className="text-5xl font-extrabold text-gray-800">404</h1>
          <h2 className="text-2xl font-semibold text-gray-700">Domain Not Found or Not Verified</h2>
          <p className="text-gray-600">
            The domain you're trying to access either doesn't exist or hasn't been verified yet. If this seems wrong,
            please contact your administrator.
          </p>
          <button
            onClick={() => window.location.replace('https://intelhrm.bcoder.online')}
            className="bg-primary hover:bg-primary-dark text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary"
          >
            Go to Main Site
          </button>
        </div>
      </div>
    </Fragment>
  );
};

export default DomainNotFound;
