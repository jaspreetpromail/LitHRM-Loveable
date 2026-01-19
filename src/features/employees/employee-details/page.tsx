import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Fragment, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Assets from './components/assests-list';
import EditEmployee from './components/edit-employee-tab';
import Incentives from './components/incentives';
import Profile from './components/profile';
import DocumentList from './document-list';

const EmployeeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expanded } = useSidebarStore();
  const { hasPermission } = useUserPermissionsStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Profile');

  if (!id) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Typography variant="body">Employee ID not found</Typography>
      </div>
    );
  }

  const sidebarItems = [
    {
      label: 'Profile',
      darkIcon: '/images/profile-dark-icon.svg',
      lightIcon: '/images/profile-light-icon.svg',
      permission: { resource: 'profiles', action: 'getMyProfile' },
    },
    {
      label: 'Assets',
      darkIcon: '/images/assets-icon.svg',
      lightIcon: '/images/asset-icon.svg',
      permission: null,
    },
    {
      label: 'Documents',
      darkIcon: '/images/documents-icon.svg',
      lightIcon: '/images/document-icon.svg',
      permission: null,
    },
    {
      label: 'Incentives',
      darkIcon: '/images/incentives-icon.svg',
      lightIcon: '/images/incentive-icon.svg',
      permission: null,
    },
    {
      label: 'Edit Employee',
      darkIcon: '/images/edit-employees.svg',
      lightIcon: '/images/edit-employee.svg',
      permission: null,
    }
  ];

  return (
    <Fragment>
      <Header>
        <div className="flex items-center justify-center">
          <Button variant="ghost" className="text-black hover:text-[var(--primary-color)]" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft/>
          </Button>
          <HeaderPageTitle>Employee Profile</HeaderPageTitle>
        </div>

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
          <div className="px-4 py-2 space-y-4 h-full overflow-y-auto no-scrollbar">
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
            {activeTab === 'Profile' && <Profile />}
            {activeTab === 'Assets' && <Assets id={id} />}
            {activeTab === 'Documents' && <DocumentList id={id} />}
            {activeTab === 'Incentives' && <Incentives id={id} />}
            {activeTab === 'Edit Employee' && <EditEmployee />}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default EmployeeDetails;
