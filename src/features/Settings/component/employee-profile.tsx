import { Fragment, useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { Pencil } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Typography } from '@/components/common/typography';
import AppAvatar from '@/components/common/app-avatar';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useAuthStore } from '@/stores';
import { get, create, upload, update } from '@/http/generic-api';
import { IEmployee, IUpdate } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { removeEmptyKeysValues } from '@/utils/helpers';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useSearchParams } from 'react-router-dom';
import Cropper from '@/components/ui/cropper';
import LoadingButton from '@/components/common/loading-button';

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
  img?: string;
};

const EmployeeProfileTab = () => {
  const [avatar, setAvatar] = useState('');
  const [employee, setEmployee] = useState<IEmployee | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const user = useAuthStore((store) => store.user);
  const updateAuthUser = useAuthStore((store) => store.update);
  const [searchParams] = useSearchParams();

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

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [cropArea, setCropArea] = useState<any>(null);

  const onCropComplete = (_: any, croppedAreaPixels: any) => setCropArea(croppedAreaPixels);

  // const onMediaLoaded = (media: { naturalWidth: number; naturalHeight: number }) => {
  //   const size = Math.min(media.naturalWidth, media.naturalHeight);
  //   setCropArea({ x: 0, y: 0, width: size, height: size });
  // };

  const handleRemoveImage = async () => {
    try {
      if (!user) {
        toast.error('Missing profileId');
        return;
      }
      setLoading(true);
      await update<any, any>('/profiles/remove/image', user.id,{});
      setEmployee((prev) => (prev ? { ...prev, imgUrl: '', img: '' } as IEmployee : prev));
      setAvatar('');
      const updated = await fetch();
      if (user) {
        updateAuthUser({ ...(user as any), imgUrl: updated?.imgUrl || '' } as any);
      }
      toast.success('Profile image removed');
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to remove profile image';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const employeeFields: { name: keyof EmployeeDetailsValues; label: string }[] = [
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
    } catch {
      toast.error('Error getting employee data');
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
        img: employee?.imgUrl || employee?.img || '',
      });
    }
  }, [employee, form]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setCropSrc(url);
      setZoom(1);
      setCrop({ x: 0, y: 0 });
    }
  };

  const getCroppedImage = async () => {
    if (!cropSrc || !cropArea) return;
    const img = new Image();
    img.src = cropSrc;
    await new Promise((resolve) => {
      img.onload = resolve as any;
      img.onerror = resolve as any;
    });
    const canvas = document.createElement('canvas');
    canvas.width = cropArea.width;
    canvas.height = cropArea.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(
      img,
      cropArea.x,
      cropArea.y,
      cropArea.width,
      cropArea.height,
      0,
      0,
      cropArea.width,
      cropArea.height
    );
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        setLoading(true);
        const formData = new FormData();
        const userId = searchParams.get('userId') || user?.id || employee?.userId || '';
        if (!userId) {
          toast.error('Missing userId');
          return;
        }
        formData.append('img', blob, 'avatar.jpg');
        formData.append('userId', userId);
        if (user?.organization?.id) formData.append('organization', user.organization.id);
        await upload('/profiles/createAndUpdate', formData);
        const updated = await fetch();
        if (user && updated?.imgUrl !== undefined) {
          updateAuthUser({ ...(user as any), imgUrl: updated.imgUrl } as any);
        }
        setAvatar('');
        toast.success('Profile image updated');
      } catch {
        toast.error('Failed to update profile image');
      } finally {
        setLoading(false);
        if (cropSrc) URL.revokeObjectURL(cropSrc);
        setCropSrc(null);
      }
    }, 'image/jpeg');
  };

  const onSubmit: SubmitHandler<EmployeeDetailsValues> = async (values) => {
    const { img, ...rest } = values;
    const userId = searchParams.get('userId') || user?.id || employee?.userId || '';
    const payload = {
      userId,
      ...rest,
      organization: user?.organization?.id || '',
    } as any;

    const filteredPayload = removeEmptyKeysValues(payload);

    try {
      if (!hasPermission('profiles', 'createAndUpdate')) return;

      setLoading(true);
      await create<IUpdate, IEmployee>('profiles/createAndUpdate', filteredPayload);
      const updated = await fetch();
      if (user && updated) {
        updateAuthUser({ ...(user as any), fullName: updated.fullName, email: updated.email } as any);
      }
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

  return (
    <Fragment>
      {/* Avatar Section */}
      <div className="bg-white p-4 sm:p-4 rounded-xl shadow space-y-4">
        <Typography variant="h5" className="font-medium">
          Profile Avatar
        </Typography>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <AppAvatar
            key={(avatar || employee?.imgUrl || employee?.img || 'empty')}
            src={avatar || employee?.imgUrl || employee?.img}
            name={employee?.fullName}
            className="w-16 h-16 sm:w-20 sm:h-20 mx-auto sm:mx-0"
          />
          <div className="flex flex-col sm:flex-row gap-2 justify-center sm:justify-start">
            <label
              className={`px-4 py-2 bg-primary text-sm text-white rounded-md cursor-pointer text-center hover:bg-primary/90 transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed pointer-events-none hover:bg-primary' : ''}`}
              aria-disabled={isLoading}
            >
              Change
              <input type="file" className="hidden" onChange={handleAvatarChange} accept="image/*" disabled={isLoading} />
            </label>
            <button
              onClick={handleRemoveImage}
              disabled={isLoading}
              className={`px-4 py-2 bg-gray-300 text-gray-800 text-sm rounded-md transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-400'}`}
            >
              Remove
            </button>
          </div>
        </div>
      </div>

      {cropSrc && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-4 space-y-4">
            <Typography variant="h5" className="font-medium">Crop Avatar</Typography>
            <div className="relative w-full h-64 bg-gray-100 rounded overflow-hidden">
              <Cropper
                image={cropSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <div className="flex justify-end gap-2">
              <LoadingButton
                onClick={async () => { setCropSrc(null); }}
                isLoading={isLoading}
                className="px-4 py-2 bg-gray-200 text-gray-700 text-sm rounded-md hover:bg-gray-300 transition-colors"
              >
                Cancel
              </LoadingButton>
              <LoadingButton
                onClick={getCroppedImage}
                isLoading={isLoading}
                className={`px-4 py-2 bg-primary text-white text-sm rounded-md transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary/90'}`}
              >
                 Save
              </LoadingButton>
            </div>
          </div>
        </div>
      )}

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
                  {employee?.[field.name] || '--'}
                </Typography>
              )}
            </div>
          ))}
        </div>
      )}
    </Fragment>
  );
};

export default EmployeeProfileTab;
