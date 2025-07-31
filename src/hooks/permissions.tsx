import { useRouteNavigator } from '@/hooks';
import { search } from '@/http/generic-api';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPermission } from '@/types/permissions';
import { useState } from 'react';

export const useRefetchPermissions = () => {
  const { setPermissions } = useUserPermissionsStore();
  const [loading, setLoading] = useState(false);

  const refetchPermissions = async (redirectRoute?: string) => {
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

  return { refetchPermissions, loading };
};
