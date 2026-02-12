import AppAvatar from '@/components/common/app-avatar';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import ProfileUploader from '@/components/common/uploader/profile-uploader';
import { Input } from '@/components/ui/input';
import { create, get, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { EmployeeDetails, IEmployee, IUpdate } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { Pencil } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import ChangePassword from './change-password';


const Profile = () => {
  const [avatar, setAvatar] = useState('');
  const [employee, setEmployee] = useState<IEmployee | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const [openUploader, setOpenUploader] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const user = useAuthStore((store) => store.user);
  const updateAuthUser = useAuthStore((store) => store.update);
  const [searchParams] = useSearchParams();
  const { dialogs, onDialogChange } = useDialogStore()

  const form = useForm<EmployeeDetails>({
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

  const employeeFields: { name: keyof EmployeeDetails; label: string }[] = [
    { name: 'fullName', label: 'Full Name' },
    { name: 'email', label: 'Email' },
    ...(user?.role?.code === 'EMPLOYEE' ? [
      { name: 'employeeId' as keyof EmployeeDetails, label: 'Employee ID' },
      { name: 'bloodGroup' as keyof EmployeeDetails, label: 'Blood Group' },
      { name: 'dob' as keyof EmployeeDetails, label: 'Date of Birth' },
      { name: 'highestEducation' as keyof EmployeeDetails, label: 'Highest Education' },
      { name: 'address' as keyof EmployeeDetails, label: 'Address' },
      { name: 'permanentAddress' as keyof EmployeeDetails, label: 'Permanent Address' },
      { name: 'employeeType' as keyof EmployeeDetails, label: 'Employee Type' },
      { name: 'dateOfJoining' as keyof EmployeeDetails, label: 'Date of Joining' },
      { name: 'maritalStatus' as keyof EmployeeDetails, label: 'Marital Status' },
      { name: 'emergencyContactNumber' as keyof EmployeeDetails, label: 'Emergency Contact Number' },
      { name: 'emergencyContactName' as keyof EmployeeDetails, label: 'Emergency Contact Name' },
      { name: 'aadharNumber' as keyof EmployeeDetails, label: 'Aadhar Number' },
      { name: 'panNumber' as keyof EmployeeDetails, label: 'PAN Number' },
      { name: 'esiAccount' as keyof EmployeeDetails, label: 'ESI Account' },
      { name: 'pfAccount' as keyof EmployeeDetails, label: 'PF Account' },
    ] : []),
  ];

  const fetch = async () => {
    try {
      if (!hasPermission('profiles', 'getMyProfile')) return;

      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      response.email = response.user?.email || '';
      response.dob = response.dob ? dateUtil(response.dob).format('yyyy-MM-dd') : '';
      response.dateOfJoining = response.dateOfJoining ? dateUtil(response.dateOfJoining).format('yyyy-MM-dd') : '';
      setEmployee(response);
      return response;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveImage = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      await update('/profiles/remove/image', user.id, { userId: user.id });

      setEmployee((prev) => prev ? { ...prev, imgUrl: '', img: '' } : prev);
      setAvatar('');
      updateAuthUser({ ...user, imgUrl: '' });
      toast.success('Profile image removed');

    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<EmployeeDetails> = async (values) => {
    if (!hasPermission('profiles', 'createAndUpdate')) return;

    const { img, ...rest } = values;
    const userId = searchParams.get('userId') || user?.id || employee?.userId || '';

    const payload = removeEmptyKeysValues({
      userId,
      ...rest,
      organization: user?.organization?.id || '',
    });

    try {
      setLoading(true);
      const response = await create<IUpdate, IEmployee>('profiles/createAndUpdate', payload);

      if (response) {
        const updated = await fetch();
        if (user && updated?.fullName && updated?.email) {
          updateAuthUser({ ...user, fullName: updated.fullName, email: updated.email });
        }
        setIsEditing(false);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
        fullName: employee.fullName || employee.user?.fullName || '',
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
        img: employee?.imgUrl || employee?.img || '',
      });
    }
  }, [employee, form]);

  return (
    <Fragment>
      {/* Avatar Section */}
      <div className="bg-white px-4 pb-4 rounded-xl shadow space-y-4">
        <Typography variant="h5" className="font-medium">
          Profile Avatar
        </Typography>
        <div className='flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 lg:gap-0'>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full lg:w-auto">
            <AppAvatar
              key={(avatar || employee?.imgUrl || employee?.img || 'empty')}
              src={avatar || employee?.imgUrl || employee?.img}
              name={employee?.fullName || employee?.user?.fullName}
              className="w-16 h-16 sm:w-20 sm:h-20 mx-auto sm:mx-0"
            />
            <div className="flex flex-col sm:flex-row gap-2 justify-center sm:justify-start w-full sm:w-auto">
              <button
                onClick={() => setOpenUploader(true)}
                disabled={isLoading}
                className={`px-4 py-2 bg-primary text-sm text-white rounded-md cursor-pointer text-center hover:bg-primary/90 transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Change
              </button>
              <button
                onClick={handleRemoveImage}
                disabled={isLoading}
                className={`px-4 py-2 bg-gray-300 text-gray-800 text-sm rounded-md transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-400'}`}
              >
                Remove
              </button>
            </div>
          </div>
          <div className="w-full sm:w-auto">
            <LoadingButton
              variant="outline"
              className='hover-primary hover:text-white px-4 py-2 font-medium w-full sm:w-auto'
              onClick={() => onDialogChange('change-password', true, { id: user?.id })}
            >
              Change Password
            </LoadingButton>
          </div>
        </div>
      </div>


      {/* Personal Information */}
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
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-4 bg-white p-4 sm:p-6 rounded-xl">
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-3 py-2 bg-primary text-white text-sm rounded-md hover:bg-primary/90 transition-colors"
              >
                {isLoading ? 'Saving...' : 'Save'}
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

      {/* Employee Fields */}
      {isLoading ? (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-1 gap-4 text-sm">
          {employeeFields.map((field) => (
            <div key={field.name} className="space-y-2 lg:flex lg:justify-between lg:gap-10 2xl:w-2/3">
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
                  {field.name === 'fullName'
                    ? (employee?.fullName || employee?.user?.fullName || '--')
                    : (employee?.[field.name] || '--')
                  }
                </Typography>
              )}
            </div>
          ))}
        </div>
      )}

      {user?.id && (
        <ProfileUploader
          openUpload={openUploader}
          setOpenUpload={setOpenUploader}
          setImgUrl={async (url) => {
            const updated = await fetch();
            if (user && updated?.imgUrl) {
              updateAuthUser({ ...user, imgUrl: updated.imgUrl });
            }
          }}
          accept="image"
          targetSize={{ width: 300, height: 300 }}
          userId={user?.id || ''}
          refetch={fetch}
        />
      )}
      {dialogs['change-password'] && <ChangePassword dialogKey="change-password" />}
    </Fragment>
  );
};

export default Profile;
