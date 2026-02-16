import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { useAuthStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Fragment, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Header, { HeaderPageTitle } from '../shared/header';
import NotificationSettingTab from './component/notification-setting';
import PaymentMethodTab from './component/payment-method';
import Profile from './component/profile';
import SecurityTab from './component/security';
import CustomDomains from './component/custom-domains';

const SettingsPage = () => {
  const { expanded } = useSidebarStore();
  const { hasPermission } = useUserPermissionsStore();
  const { user } = useAuthStore();
  const [searchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('My Profile');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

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
    ...(user?.role?.code === 'ORGANIZATION' ? [{
      label: 'Payment Method',
      darkIcon: '/images/payment-icon.svg',
      lightIcon: '/images/payment-light-icon.svg',
      permission: null,
    }] : []),
    ...(user?.role?.code === 'ORGANIZATION' ? [{
      label: 'Custom Domains',
      darkIcon: '/images/ic_domain_dark.svg',
      lightIcon: '/images/ic_domain_light.svg',
      permission: null,
    }] : []),
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Profile</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4" alt="Notifications" />
      </Header>

      <SEO title="Profile | Bteam" description="Profile page for Bteam" name="Bteam" type="webapp" />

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
            {activeTab === 'My Profile' && <Profile />}
            {activeTab === 'Notifications' && <NotificationSettingTab />}
            {activeTab === 'Security' && <SecurityTab />}
            {activeTab === 'Payment Method' && <PaymentMethodTab />}
            {activeTab === 'Custom Domains' && <CustomDomains />}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SettingsPage;

