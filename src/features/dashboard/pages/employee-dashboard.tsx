import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useDialogStore } from '@/stores';
import { Fragment } from 'react/jsx-runtime';
import CheckInOut from '../components/check-in-out';
import NotificationsList from '../components/notifications-list';

const EmployeeDashboard = () => {
  const { onDialogChange } = useDialogStore();

  const checkInOut = () => {
    onDialogChange('checkInOut', true);
  };

  const notificationsList = () => {
    onDialogChange('notificationsList', true);
  };
  return (
    <Fragment>
      <Header>
        <div className='flex flex-col'>
          <HeaderPageTitle>Dashboard</HeaderPageTitle>
          <h2> employee Dashboard</h2>
        </div>
        <div className="hidden sm:flex items-center gap-2 border-r-2 pr-4 justify-center">
          <div className="flex justify-end mr-3">
            <div className="flex items-center gap-2">
              <div>
                <h3 className="text-[#52575D] text-xs text-end">Last In </h3>
                <p className="text-primary text-xs">Today | 10:15 AM</p>
              </div>
              <div>
                <img onClick={checkInOut} src="/images/logout.svg" className="h-6 w-6" />
              </div>
            </div>
          </div>
          <img onClick={notificationsList} src="/images/ic_notify.svg" className="h-4 w-4 mr-2" />
        </div>
      </Header>

      <CheckInOut dialogKey="checkInOut" />
      <NotificationsList dialogKey="notificationsList" />
    </Fragment>
  );
};

export default EmployeeDashboard;
