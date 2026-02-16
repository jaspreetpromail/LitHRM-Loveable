import AppAvatar from '@/components/common/app-avatar';
import { Typography } from '@/components/common/typography';
import ProfileUploader from '@/components/common/uploader/profile-uploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { create, get, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { EmployeeDetails, IEmployee, IUpdate } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { Edit, X } from 'lucide-react';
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
      setEmployee((prev) => prev ? { ...prev, imgUrl: '', img: '' } : prev);
      setAvatar('');
      updateAuthUser({ ...user, imgUrl: '' });

      await update('/profiles/remove/image', user.id, { userId: user.id });
      toast.success('Profile image removed');

    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
      fetch();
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
      <div className="bg-white px-4 py-4 rounded-xl box-shadow space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6 w-full lg:w-auto">
          <div className="relative w-fit mx-auto sm:mx-0">
            <AppAvatar
              key={(avatar || employee?.imgUrl || employee?.img || 'empty')}
              src={avatar || employee?.imgUrl || employee?.img || null}
              name={employee?.fullName || employee?.user?.fullName}
              className="w-20 h-20 text-4xl"
              onClick={() => setOpenUploader(true)}
            />
            {(avatar || employee?.imgUrl || employee?.img) ? (
              <div
                className="absolute top-0 right-0 cursor-pointer w-6 h-6 bg-white rounded-md p-0.5 shadow-md flex items-center justify-center border border-primary hover-primary transition-colors"
                onClick={handleRemoveImage}
                title="Remove Avatar"
              >
                <X size={16} className="text-primary hover:text-white" />
              </div>
            ) : (
              <img
                className="absolute top-0 right-0 cursor-pointer w-6 h-6 bg-white rounded-md p-0.5 shadow-md"
                src="/images/camera.svg"
                onClick={() => setOpenUploader(true)}
                alt="Upload Avatar"
              />
            )}
          </div>
          <Typography variant="h5" className="font-medium">
            {employee?.fullName || employee?.user?.fullName}
          </Typography>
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
              <Button
                size={'sm'}
                variant={'outline'}
                className="box-shadow gap-2 items-center"
                onClick={() => setIsEditing(true)}
              >
                <Edit size={16} />
              </Button>
            )
          ) : (
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-4 bg-white p-4 sm:p-6 rounded-xl">
              <Button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 rounded-md"
              >
                {isLoading ? 'Saving...' : 'Save'}
              </Button>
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
