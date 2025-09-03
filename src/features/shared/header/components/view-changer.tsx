import { Typography } from '@/components/common/typography';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { search } from '@/http/generic-api';
import { useAuthStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IPermission } from '@/types/permissions';
import { useState } from 'react';
import instance from '@/http/api/instance';
import toast from 'react-hot-toast';
import { useRouteNavigator } from '@/hooks';

const ViewChanger = () => {
  const { isAdminView, setIsAdminView, setPermissions } = useUserPermissionsStore();
  const { user, admin_session, access_exit } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const {reloadRoute}= useRouteNavigator()

  const fetchPermissions = async () => {
    try {
      setLoading(true);

      const response = await search<IPermission>(
        'permissions',
        {
          serverPaging: false,
        },
      
      );

      if (response) {
        setPermissions(response.items);
        setIsAdminView(!isAdminView);
        reloadRoute()
        
      }
    } catch (error) {
      toast.error('Falied to change view');
      console.log('error', error);
    } finally {
      setLoading(false);
    }
  };


  return (
    <DropdownMenuItem onClick={fetchPermissions}>
      <Typography variant="small">{isAdminView ? 'Switch to Employee View' : 'Switch to Admin View'}</Typography>
    </DropdownMenuItem>
  );
};

export default ViewChanger;
