import { get, search } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useState, useEffect } from 'react';

interface Permission {
  id: string;
  name: string;
  route: string;
  createdAt: string;
  updatedAt: string;
  module: string;
  key: string;
  label: string;
  type: string;
  default: boolean;
}

export const usePermissionService = (module?: string) => {
  const [permissions, setPermissions] = useState<Permission[] | null>(null);
  const [role, setRole] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((s) => s.user);

  // Fetch permissions
  const fetchPermissions = async () => {
    try {
      setLoading(true);
      const response = await search<Permission>('permissions', {
        serverPaging: false,
        query: { type: 'both', module: module },
      });
      if (response) setPermissions(response.items);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch role by ID
  const fetchRole = async () => {
    try {
      setLoading(true);
      const response = await get('roles', { id: user?.role?.id });
      if (response) setRole(response);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Effect to fetch data when userRoleId changes
  useEffect(() => {
    if (!user) return;

    const init = async () => {
      await fetchPermissions();
      await fetchRole();
    };

    init();
  }, [user]);

  const hasPermission = (permissionName: string): boolean => {
    if (!permissions?.length || !role?.permissions) return false;

    const filteredPermissions = permissions.filter((perm: Permission) => role.permissions.includes(perm.id));

    return filteredPermissions.some((perm: Permission) => {
      const parts = perm.name.split('.');
      const lastPart = parts[1];

      return lastPart.toLowerCase() === permissionName.toLowerCase();
    });
  };

  return {
    loading,
    hasPermission,
    permissions,
    role,
    refresh: () => {
      if (user) {
        fetchPermissions();
        fetchRole();
      }
    },
  };
};
