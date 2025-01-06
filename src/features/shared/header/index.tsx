import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Typography } from '@/components/common/typography';
import { useDialogStore } from '@/stores/dialog';
import { useAuthStore } from '@/stores/auth';
import { Paths } from '@/constants';
import Logout from './logout';
import { ChevronLeft } from 'lucide-react';
import { ReactNode } from 'react';

interface CommonProps {
  children: ReactNode;
}

const Header: React.FC<CommonProps> = ({ children }) => {
  const navigate = useNavigate();
  const user = useAuthStore((store) => store.user);
  const onDialogChange = useDialogStore((store) => store.onDialogChange);

  const handleProfileClick = () => {
    navigate(Paths.DASHBOARD);
  };
  
  const handleNavigate = (value: any) => {
    navigate(value);
  };

  const handleLogoutClick = () => {
    onDialogChange('logout', true);
  };

  return (
    <header className="w-full bg-white px-4 py-2">
      <div className="flex justify-between items-center gap-2">
        {children}
        <div className="flex items-center gap-2">
          <div className="flex flex-col justify-end">
            <Typography variant="small">{user?.fullName}</Typography>
            <Typography variant="small">{user?.email}</Typography>
          </div>
          {/* <Separator /> */}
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
              <DropdownMenuItem onClick={handleProfileClick}>
                <Typography variant="small">Profile</Typography>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogoutClick}>
                <Typography variant="small">Logout</Typography>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <Logout dialogKey="logout" />
    </header>
  );
};



const HeaderPageTitle: React.FC<CommonProps> = ({ children }) => {
  return (
    <Typography variant="h3" className="flex gap-1 cursor-pointer items-center">
      {children}
    </Typography>
  )

}

export { HeaderPageTitle };
export default Header;
