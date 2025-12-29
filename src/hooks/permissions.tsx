import { search } from '@/http/generic-api';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPermission } from '@/types/permissions';
import { useState } from 'react';
import toast from 'react-hot-toast';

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
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return { refetchPermissions, loading };
};
