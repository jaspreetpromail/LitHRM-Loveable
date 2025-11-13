import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Fragment, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import EmployeeProfileTab from './component/employee-profile';
import NotificationSettingTab from './component/notification-setting';
import SecurityTab from './component/security';
import PaymentMethodTab from './component/payment-method';


const SettingsPage = () => {
  const { expanded } = useSidebarStore();
  const { hasPermission } = useUserPermissionsStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('My Profile');

  const sidebarItems = [
    {
      label: 'My Profile',
      darkIcon: '/images/profile-dark-icon.svg',
      lightIcon: '/images/profile-light-icon.svg',
      permission: { resource: 'profiles', action: 'getMyProfile' },
    },
    {
      label: 'Notifications',
      darkIcon: '/images/notificatiions.svg',
      lightIcon: '/images/notification-light-icon.svg',
      permission: null,
    },
    {
      label: 'Security',
      darkIcon: '/images/security.svg',
      lightIcon: '/images/security-light-icon.svg',
      permission: null,
    },
    {
      label: 'Payment Method',
      darkIcon: '/images/payment-icon.svg',
      lightIcon: '/images/payment-light-icon.svg',
      permission: null,
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employee Profile</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4" alt="Notifications" />
      </Header>

      <SEO title="Employee Profile | Bteam" description="Employee Profile page for Bteam" name="Bteam" type="webapp" />

      <div
        className={cn(
          'flex flex-col md:flex-row bg-white shadow-lg rounded-xl overflow-hidden transition-all duration-500 no-scrollbar',
          'h-[calc(100dvh-110px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-110px)] lg:h-[calc(100dvh-110px)] xl:h-[calc(100dvh-120px)]',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-primary bg-opacity-50 z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div
          className={cn(
            'bg-white box-shadow transition-transform duration-300 z-50',
            'md:relative md:translate-x-0 md:w-64 md:flex-shrink-0',
            'fixed left-0 top-0 h-full w-64',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          )}
        >
          <div className="p-4 md:p-6 space-y-4 h-full overflow-y-auto no-scrollbar">
            {/* <div className="flex justify-between items-center md:hidden mb-4">
              <Typography variant="h5" className="font-medium">
                Settings
              </Typography>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div> */}

            <div className="space-y-2">
              {sidebarItems
                .filter((item) =>
                  item.permission ? hasPermission(item.permission.resource, item.permission.action) : true,
                )
                .map((item, index) => (
                  <button
                    key={index}
                    className={cn(
                      'w-full flex items-center gap-2 px-3 py-2 rounded-md font-medium text-sm transition-colors',
                      activeTab === item.label ? 'bg-primary text-white' : 'hover:bg-gray-100 text-gray-700',
                    )}
                    onClick={() => {
                      setActiveTab(item.label);
                      setSidebarOpen(false);
                    }}
                  >
                    <img
                      src={activeTab === item.label ? item.lightIcon : item.darkIcon}
                      className="h-5 w-5 flex-shrink-0"
                      alt=""
                    />
                    <Typography variant="body" className="truncate">
                      {item.label}
                    </Typography>
                  </button>
                ))}
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
            {activeTab === 'My Profile' && <EmployeeProfileTab />}
            {activeTab === 'Notifications' && <NotificationSettingTab />}
            {activeTab === 'Security' && <SecurityTab />}
            {activeTab === 'Payment Method' && <PaymentMethodTab />}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SettingsPage;

