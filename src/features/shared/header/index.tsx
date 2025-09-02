import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRefetchPermissions } from '@/hooks/permissions';
import { resetStoreWithoutAuth } from '@/stores';
import { useAuthStore } from '@/stores/auth';
import { useDialogStore } from '@/stores/dialog';
import { ReactNode, useState } from 'react';
import EmployeeChangePassword from './components/employee-change-password';
import Profile from './components/profile';
import Logout from './logout';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { update } from '@/http/generic-api';

interface CommonProps {
  children: ReactNode;
}

const Header: React.FC<CommonProps> = ({ children }) => {
  const { onDialogChange } = useDialogStore();
  const { refetchPermissions } = useRefetchPermissions();
  const { isAdminView, setIsAdminView } = useUserPermissionsStore();
  const { user, admin_session, access_exit } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const handleLogoutClick = () => {
    onDialogChange('logout', true);
  };

  const handleExit = () => {
    resetStoreWithoutAuth();
    access_exit();
    refetchPermissions('/employees');
  };

  // const UpdateView = async () => {
  //   try {
  //     setLoading(true);
  //     if (!user?.id) return;

  //     const payload = { isAdminView: !isAdminView };
  //     await update<any, any>(`users/${user.id}/updateView`);

  //     setIsAdminView(!isAdminView);
  //   } catch (error) {
  //     console.error('Failed to update view:', error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <>
      <header className="w-full z-50 bg-white sticky top-0 py-2">
        <div className="flex justify-between items-center gap-3">
          <div className="flex gap-1 items-center justify-between w-full">{children}</div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex flex-col justify-end">
              <Typography variant="small">{user?.fullName}</Typography>
              <Typography variant="small">{user?.email}</Typography>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger className="focus:outline-none">
                <Avatar className="border border-theme-border">
                  <AvatarImage src={user?.imgUrl} />
                  <AvatarFallback>
                    <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="mr-4">
                <DropdownMenuLabel>
                  <div className="flex gap-2">
                    <Avatar className="border border-theme-border">
                      <AvatarImage src={user?.imgUrl} />
                      <AvatarFallback>
                        <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col justify-center">
                      <Typography variant="small">{user?.fullName}</Typography>
                      <Typography variant="small">{user?.email}</Typography>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onDialogChange('profile', true)}>
                  <Typography variant="small">Profile</Typography>
                </DropdownMenuItem>

                {user?.role?.code !== 'EMPLOYEE' && (
                  <DropdownMenuItem
                  //  onClick={UpdateView}
                   >
                    <Typography variant="small">
                      {isAdminView ? 'Switch to Employee View' : 'Switch to Admin View'}
                    </Typography>
                  </DropdownMenuItem>
                )}

                {user?.role?.code !== 'SUPER_ADMIN' && (
                  <DropdownMenuItem onClick={() => onDialogChange('emp-change-password', true, { id: user?.id })}>
                    <Typography variant="small">Change Password</Typography>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={handleLogoutClick}>
                  <Typography variant="small">Logout</Typography>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {admin_session && (
              <Button variant={'outline'} size={'sm'} onClick={() => handleExit()}>
                Exit
              </Button>
            )}
          </div>
        </div>
        <Profile dialogKey="profile" />
        <Logout dialogKey="logout" />
        <EmployeeChangePassword dialogKey="emp-change-password" />
      </header>
    </>
  );
};

const HeaderPageTitle: React.FC<CommonProps> = ({ children }) => {
  return (
    <Typography variant="h4" className="flex py-5 gap-1 cursor-pointer items-center">
      {children}
    </Typography>
  );
};

export { HeaderPageTitle };
export default Header;
