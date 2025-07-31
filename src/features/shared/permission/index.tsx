import LoadingOverlay from '@/components/common/loaders/doamin-overlay';
import { Typography } from '@/components/common/typography';
import MainLayout from '@/features/layouts/main-layout';
import { search } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPermission } from '@/types/permissions';
import { Loader2, ShieldCheck } from 'lucide-react';
import React, { ReactNode, useEffect, useState } from 'react';

const PermissionsVerification = ({ children }: { children: React.ReactNode }) => {
  const { setPermissions } = useUserPermissionsStore();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const fetchPermissions = async (redirectRoute?: string) => {
    try {
      setLoading(true);

      const response = await search<IPermission>('permissions', {
        serverPaging: false,
      });

      if (response) {
        setPermissions(response.items);
      }

      if (redirectRoute) {
        window.location.href = redirectRoute;
      }
    } catch (error) {
      console.error('Failed to refetch permissions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role?.code !== 'SUPER_ADMIN') {
      fetchPermissions();
    }
  }, [user]);

  if (loading) return <CheckingPermissions />;

  return <>{children}</>;
};

const CheckingPermissions = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-white via-neutral-100 to-neutral-200 backdrop-blur-md">
      <div className="shadow-xl flex flex-col items-center justify-center rounded-2xl bg-white px-8 py-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <Typography variant="h5" className="mt-4 text-lg font-semibold text-primary">
          Verifying Access
        </Typography>
        <Typography variant="body" className="mt-1 text-sm text-neutral-600">
          Checking your Permissions status...
        </Typography>
        <Loader2 className="mt-5 h-5 w-5 animate-spin text-primary" />
      </div>
    </div>
  );
};

export default PermissionsVerification;

const PermissionsVerificationGuardLayout = ({ children }: { children: ReactNode }) => {
  return (
    <PermissionsVerification>
      <MainLayout>{children}</MainLayout>
    </PermissionsVerification>
  );
};

export { PermissionsVerificationGuardLayout };
