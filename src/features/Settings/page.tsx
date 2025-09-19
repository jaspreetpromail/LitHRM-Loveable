import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Input } from '@/components/ui/input';
import { create, get } from '@/http/generic-api';
import { useAuthStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee, IUpdate } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { AxiosError } from 'axios';
import { Pencil, X } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import Header, { HeaderPageTitle } from '../shared/header';

type EmployeeDetailsValues = {
  fullName: string;
  email: string;
  employeeId: string;
  bloodGroup?: string;
  dob?: string;
  highestEducation?: string;
  address?: string;
  permanentAddress?: string;
  employeeType?: string;
  dateOfJoining?: string;
  maritalStatus?: string;
  emergencyContactNumber?: string | number | undefined;
  emergencyContactName?: string;
  aadharNumber?: string;
  panNumber?: string;
  esiAccount?: string;
  pfAccount?: string;
};

const SettingsPage = () => {
  const [avatar, setAvatar] = useState('');
  const { expanded } = useSidebarStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [employee, setEmployee] = useState<IEmployee | null>(null);
  const [sidebarOpen, setsidebarOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchParams] = useSearchParams();
  const user = useAuthStore((store) => store.user);
  const { hasPermission } = useUserPermissionsStore();
  const [activeTab, setActiveTab] = useState('My Profile');

  const fetch = async () => {
    try {
      if (!hasPermission('profiles', 'getMyProfile')) {
        return;
      }
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      response.email = response.user?.email || '';
      response.dob = response.dob ? dateUtil(response.dob).format('yyyy-MM-dd') : '';
      response.dateOfJoining = response.dateOfJoining ? dateUtil(response.dateOfJoining).format('yyyy-MM-dd') : '';
      if (response) setEmployee(response);
    } catch (error) {
      toast.error('Error getting employee data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  const form = useForm<EmployeeDetailsValues>({
    defaultValues: {
      fullName: '',
      email: '',
      employeeId: '',
      bloodGroup: '',
      dob: '',
      highestEducation: '',
      address: '',
      permanentAddress: '',
      employeeType: '',
      dateOfJoining: '',
      maritalStatus: '',
      emergencyContactNumber: undefined,
      emergencyContactName: '',
      aadharNumber: '',
      panNumber: '',
      esiAccount: '',
      pfAccount: '',
    },
  });
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setAvatar(url);
    }
  };

  const onSubmit: SubmitHandler<EmployeeDetailsValues> = async (values) => {
    const payload = {
      userId: searchParams.get('userId') || '',
      ...values,
      organization: user?.organization?.id || '',
    };

    const filteredPayload = removeEmptyKeysValues(payload);

    try {
      if (!hasPermission('profiles', 'createAndUpdate')) {
        return;
      }
      setLoading(true);
      await create<IUpdate, IEmployee>('profiles/createAndUpdate', filteredPayload);
      await fetch();
      setIsEditing(false);
      toast.success('Employee updated successfully');
    } catch (error) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || 'Unable to update Employee'
          : typeof error === 'string'
            ? error
            : 'Something went wrong';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  useEffect(() => {
    if (employee) {
      form.reset({
        fullName: employee.fullName || '',
        email: employee.user?.email || '',
        employeeId: employee.employeeId || '',
        bloodGroup: employee.bloodGroup || '',
        dob: employee.dob ? dateUtil(employee.dob).format('yyyy-MM-dd') : '',
        highestEducation: employee.highestEducation || '',
        address: employee.address || '',
        permanentAddress: employee.permanentAddress || '',
        employeeType: employee.employeeType || '',
        dateOfJoining: employee.dateOfJoining ? dateUtil(employee.dateOfJoining).format('yyyy-MM-dd') : '',
        maritalStatus: employee.maritalStatus || '',
        emergencyContactNumber: employee.emergencyContactNumber!,
        emergencyContactName: employee.emergencyContactName || '',
        aadharNumber: employee.aadharNumber || '',
        panNumber: employee.panNumber || '',
        esiAccount: employee.esiAccount || '',
        pfAccount: employee.pfAccount || '',
      });
    }
  }, [employee]);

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
  ];

  const employeeFields: { name: keyof EmployeeDetailsValues; label: String }[] = [
    { name: 'fullName', label: 'Full Name' },
    { name: 'email', label: 'Email' },
    { name: 'employeeId', label: 'Employee ID' },
    { name: 'bloodGroup', label: 'Blood Group' },
    { name: 'dob', label: 'Date of Birth' },
    { name: 'highestEducation', label: 'Highest Education' },
    { name: 'address', label: 'Address' },
    { name: 'permanentAddress', label: 'Permanent Address' },
    { name: 'employeeType', label: 'Employee Type' },
    { name: 'dateOfJoining', label: 'Date of Joining' },
    { name: 'maritalStatus', label: 'Marital Status' },
    { name: 'emergencyContactNumber', label: 'Emergency Contact Number' },
    { name: 'emergencyContactName', label: 'Emergency Contact Name' },
    { name: 'aadharNumber', label: 'Aadhar Number' },
    { name: 'panNumber', label: 'PAN Number' },
    { name: 'esiAccount', label: 'ESI Account' },
    { name: 'pfAccount', label: 'PF Account' },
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
            onClick={() => setsidebarOpen(false)}
          />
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
            <div className="flex justify-between items-center md:hidden mb-4">
              <Typography variant="h5" className="font-medium">
                Settings
              </Typography>
              <button onClick={() => setsidebarOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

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
                      setsidebarOpen(false);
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

        <div className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 space-y-4 sm:space-y-6">
            {activeTab === 'My Profile' && hasPermission('profiles', 'getMyProfile') && (
              <>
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
                        <input
                          type="file"
                          className="hidden"
                          onChange={(e) => handleAvatarChange(e)}
                          accept="image/*"
                        />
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

                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-2">
                  <Typography variant="h5" className="font-medium">
                    Personal Information
                  </Typography>
                  <div className="flex items-center gap-2">
                    {!isEditing ? (
                      hasPermission('profiles', 'createAndUpdate') && (
                        <button
                          type="button"
                          onClick={() => setIsEditing(true)}
                          className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                          Edit
                        </button>
                      )
                    ) : (
                      <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="flex gap-4 bg-white p-4 sm:p-6 rounded-xl"
                      >
                        <button
                          type="submit"
                          disabled={isLoading}
                          className="flex items-center justify-center gap-2 px-3 py-2 bg-primary text-white text-sm rounded-md hover:bg-primary/90 transition-colors"
                        >
                          {isLoading ? 'Saving...' : 'Submit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)}
                          className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
                        >
                          Cancel
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {isLoading ? (
                  <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 text-sm">
                    {employeeFields.map((field) => (
                      <div key={field.name} className="space-y-2 lg:flex lg:justify-between lg:gap-10 2xl:w-2/3 ">
                        <Typography variant="body-small" className="text-gray-500 font-medium">
                          {field.label}
                        </Typography>
                        {isEditing ? (
                          <Controller
                            name={field.name}
                            control={form.control}
                            render={({ field: controllerField }) => (
                              <Input
                                {...controllerField}
                                className="border rounded-md px-2 py-1 h-8 sm:h-4 md:h-8 text-sm w-full lg:w-2/3"
                              />
                            )}
                          />
                        ) : (
                          <Typography variant="body" className="text-gray-700 font-normal lg:w-2/3">
                            {employee?.[field.name] || '--'}
                          </Typography>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}


            {activeTab === 'Notifications' && (
              <div className="bg-white p-6 rounded-xl shadow">
                <Typography variant="h5">Notifications Settings</Typography>
              </div>
            )}

            {activeTab === 'Security' && (
              <div className="bg-white p-6 rounded-xl shadow">
                <Typography variant="h5">Security Settings</Typography>
              </div>
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SettingsPage;
