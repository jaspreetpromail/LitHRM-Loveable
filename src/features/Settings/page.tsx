import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Pencil, Menu, X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import Header, { HeaderPageTitle } from '../shared/header';
import { get, update } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import toast from 'react-hot-toast';
import { dateUtil } from '@/utils/date';

const SettingsPage = () => {
  const [avatar, setAvatar] = useState('');
  const { expanded } = useSidebarStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [employee, setEmployee] = useState<IEmployee | null>(null);
  const [sidebarOpen, setsidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response) {
        setEmployee(response);
      }
    } catch (error) {
      toast.error('Error getting Employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setAvatar(url);
    }
  };

  const sidebarItems = [
    { icon: '/images/profile.svg', label: 'My Profile', active: true },
    { icon: '/images/notificatiions.svg', label: 'Notifications', active: false },
    { icon: '/images/security.svg', label: 'Security', active: false },
  ];

  const employeeFields = [
    { label: 'Full Name', value: employee?.fullName },
    { label: 'email', value: employee?.user?.email },
    { label: 'Employee ID', value: employee?.employeeId },
    { label: 'Blood Group', value: employee?.bloodGroup },
    { label: 'Date of Birth', value: employee?.dob ? dateUtil(employee.dob).format('dd MMM yyyy') : null },
    { label: 'Highest Education', value: employee?.highestEducation },
    { label: 'Address', value: employee?.address },
    { label: 'Permanent Address', value: employee?.permanentAddress },
    { label: 'Employee Type', value: employee?.employeeType },
    { label: 'Status', value: employee?.status },
    {
      label: 'Date of Joining',
      value: employee?.dateOfJoining ? dateUtil(employee.dateOfJoining).format('dd MMM yyyy') : null,
    },
    { label: 'Marital Status', value: employee?.maritalStatus },
    { label: 'Emergency Contact Number', value: employee?.emergencyContactNumber },
    { label: 'Emergency Contact Name', value: employee?.emergencyContactName },
    { label: 'Aadhar Number', value: employee?.aadharNumber },
    { label: 'PAN Number', value: employee?.panNumber },
    { label: 'ESI Account', value: employee?.esiAccount },
    { label: 'PF Account', value: employee?.pfAccount },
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
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={() => setsidebarOpen(false)} />
        )}

        <div
          className={cn(
            'bg-white box-shadow transition-transform duration-300 z-50',
            'md:relative md:translate-x-0 md:w-64 md:flex-shrink-0',
            'fixed left-0 top-0 h-full w-64',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
          )}
        >
          <div className="p-4 md:p-6 space-y-4 h-full overflow-y-auto no-scrollbar">
            {/* Mobile header */}
            <div className="flex justify-between items-center md:hidden mb-4">
              <Typography variant="h5" className="font-medium">
                Settings
              </Typography>
              <button onClick={() => setsidebarOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2">
              {sidebarItems.map((item, index) => (
                <button
                  key={index}
                  className={cn(
                    'w-full flex items-center gap-2 px-3 py-2 rounded-md font-medium text-sm transition-colors',
                    item.active ? 'bg-primary text-white' : 'hover:bg-gray-100 text-gray-700',
                  )}
                  onClick={() => setsidebarOpen(false)}
                >
                  <img src={item.icon} className="h-5 w-5 flex-shrink-0" alt="" />
                  <Typography variant="body" className="truncate">
                    {item.label}
                  </Typography>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
            <div className="bg-white p-4 sm:p-6 rounded-xl shadow space-y-4">
              <Typography variant="h5" className="font-medium">
                Profile Avatar
              </Typography>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <img
                  src={avatar || '/images/default-avatar.png'}
                  alt="avatar"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border mx-auto sm:mx-0"
                />
                <div className="flex flex-col sm:flex-row gap-2 justify-center sm:justify-start">
                  <label className="px-4 py-2 bg-primary text-sm text-white rounded-md cursor-pointer text-center hover:bg-primary/90 transition-colors">
                    Change
                    <input type="file" className="hidden" onChange={handleAvatarChange} accept="image/*" />
                  </label>
                  <button
                    onClick={() => setAvatar('')}
                    className="px-4 py-2 bg-gray-300 text-gray-800 text-sm rounded-md hover:bg-gray-400 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 sm:p-6 rounded-xl shadow">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2">
                <Typography variant="h5" className="font-medium">
                  Personal Information
                </Typography>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center justify-center gap-2 px-3 py-2 border text-sm box-shadow rounded-md hover:bg-gray-100 transition-colors"
                >
                  <Pencil className="text-primary" size={16} />
                  <span>{isEditing ? 'Cancel' : 'Edit'}</span>
                </button>
              </div>

              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 text-sm">
                  {employeeFields.map((field, index) => (
                    <div key={index} className="space-y-1 lg:flex lg:justify-between xl:w-1/2 2xl:w-1/2">
                      <Typography variant="body-small" className="text-gray-500 font-medium">
                        {field.label}
                      </Typography>

                      {isEditing ? (
                        <input
                          type="text"
                          defaultValue={field.value || ''}
                          className="border rounded-md px-2 py-1 text-sm w-full lg:w-2/3"
                        />
                      ) : (
                        <Typography variant="small" className="text-gray-900 break-words">
                          {field.value || '--'}
                        </Typography>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SettingsPage;
