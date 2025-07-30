import SEO from '@/components/common/seo';
import { Fragment } from 'react';

const DomainNotFound = () => {
  return (
    <Fragment>
      <SEO title="403 - Access Denied" description="You do not have access to this domain" name="Project" type="webapp" />
      <div className="flex justify-center items-center h-screen px-12">
        <div className="text-center max-w-xl px-4">
          <h1 className="text-6xl font-bold mb-4">404</h1>
          <h3 className="text-2xl font-bold mb-2">Access Denied</h3>
          <p className="text-lg mb-4">
            You do not have permission to access this domain. If you believe this is a mistake, please contact your administrator.
          </p>
          <button
            onClick={() => window.location.replace('https://intelhrm.bcoder.online')}
            className="bg-primary text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline"
          >
            Go to Main Site
          </button>
        </div>
      </div>
    </Fragment>
  );
};

export default DomainNotFound;
