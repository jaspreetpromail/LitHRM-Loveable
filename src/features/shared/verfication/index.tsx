import LoadingOverlay from '@/components/common/loaders/verfiying-loader';
import DomainNotFound from '@/features/errors/domain-not-found';
import { get } from '@/http/generic-api';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface DomainVerificationProps {
  children: React.ReactNode;
}

const DomainVerification: React.FC<DomainVerificationProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [isVerified, setIsVerified] = useState<boolean | null>(null);

  const verifyDomain = async () => {
    try {
      const response = await get<{ isVerified: boolean }>('domains', {});
      setIsVerified(response.isVerified);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
      setIsVerified(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    verifyDomain();
  }, []);

  if (isLoading) return <LoadingOverlay />;
  if (!isVerified) return <DomainNotFound />;

  return <>{children}</>;
};

export default DomainVerification;
