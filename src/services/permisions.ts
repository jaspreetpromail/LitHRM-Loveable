import { get, search } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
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
  const {permissions, role, setRole, setPermissions} = useUserPermissionsStore();
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((s) => s.user);

  // Fetch permissions
  const fetchPermissions = async () => {
    try {
      const response = await search<Permission>('permissions', {
        serverPaging: false,
        query: { type: 'both', module: module },
      });
      if (response) setPermissions(module!, response.items);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch role by ID
  const fetchRole = async () => {
    try {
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
      setLoading(true);
      if (!permissions[module!]?.length) {
        await fetchPermissions();
      }
      if (!role) {
        await fetchRole();
      }
      setLoading(false);
    };

    init();
  }, [user]);

  const hasPermission = (permissionName: string): boolean => {
    if (!permissions[module!]?.length || !role?.permissions) return false;

    const filteredPermissions = permissions[module!]?.filter((perm: Permission) => role.permissions.includes(perm.id)) || [];

    return filteredPermissions.some((perm: Permission) => {
      const parts = perm.name.split('.');
      const lastPart = parts[1];

      return lastPart.toLowerCase() === permissionName.toLowerCase();
    });
  };

  return {
    loading,
    hasPermission,
    permissions: permissions[module!] || [],
    role,
    refresh: () => {
      if (user) {
        fetchPermissions();
        fetchRole();
      }
    },
  };
};
