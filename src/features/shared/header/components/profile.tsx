import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import { get } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useProfileStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface ProfileProps {
  dialogKey: string;
}

const ProfileSchema = z.object({});
export type ProfileInput = z.TypeOf<typeof ProfileSchema>;

interface Organization {
  id: string;
  companyName?: string;
  fullName: string;
  email: string;
  status: string;
  image?: string;
  phoneNo?: string;
  plan: {
    name?: string;
  };
  employeeLength?: number;
  createdAt?: string;
  updatedAt?: string;
}

const Profile: React.FC<ProfileProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const { setFilters } = useProfileStore();
  const { user } = useAuthStore();
  const organizationId = user?.organization?.id;
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<ProfileInput>({
    resolver: zodResolver(ProfileSchema),
    defaultValues: {},
  });

  const fetchOrganization = async () => {
    try {
      // if (!hasPermission('organizations', 'get')) {
      //   return;
      // }
      setLoading(true);
      if (!organizationId) {
        // toast.error('Organization ID not found');
        return;
      }
      const response = await get<Organization>(`organizations/${organizationId}`);
      if (response) {
        setOrganization(response);
      } else {
        // toast.error('No organization data found');
      }
    } catch (error) {
      // toast.error('Error fetching profile data');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganization();
  }, [organizationId]);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, [setFilters]);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey], form]);

  return (
    <CustomDialog title="Profile Details" className="max-w-[550px] items-center justify-center" dialogKey={dialogKey}>
      <div className="items-center space-y-8">
        <Typography variant="table">View your profile information</Typography>

        {loading ? (
          <Typography variant="body">Loading...</Typography>
        ) : !organization ? (
          <Typography variant="body">No organization data available</Typography>
        ) : (
          <div className="flex box-shadow shadow-xl bg-white rounded-xl">
            <div className="py-6 px-6">
              <div className="border w-32 h-32 rounded-full overflow-hidden">
                <img
                  className="object-cover w-32 h-32 rounded-full object-top max-w-none"
                  src={organization.image || '/images/sidebar-inactive/Employees.svg'}
                  alt="Profile"
                />
              </div>
            </div>

            <div className="pb-5 px-6 space-y-5 pr-8 text-right">
              <div className="flex justify-between items-center gap-12 pt-8">
                <Typography variant="body-small" className="text-[#8a8a8b]">
                  Company Name:
                </Typography>
                <Typography variant="small">
                  {typeof organization.companyName === 'string' ? organization.companyName : '-'}
                </Typography>
              </div>

              <div className="flex justify-between items-center gap-12">
                <Typography variant="body-small" className="text-[#8a8a8b]">
                  Name:
                </Typography>
                <Typography variant="small">
                  {typeof organization.fullName === 'string' ? organization.fullName : '-'}
                </Typography>
              </div>

              <div className="flex justify-between items-center gap-12">
                <Typography variant="body-small" className="text-[#8a8a8b]">
                  Email:
                </Typography>
                <Typography variant="small">
                  {typeof organization.email === 'string' ? organization.email : '-'}
                </Typography>
              </div>

              <div className="flex justify-between items-center gap-12">
                <Typography variant="body-small" className="text-[#8a8a8b]">
                  Mobile No:
                </Typography>
                <Typography variant="small">
                  {typeof organization.phoneNo === 'string' ? organization.phoneNo : '-'}
                </Typography>
              </div>

              <div className="flex justify-between items-center gap-12">
                <Typography variant="body-small" className="text-[#8a8a8b]">
                  Plan:
                </Typography>
                <Typography variant="small">
                  {typeof organization.plan?.name === 'string' ? organization.plan?.name : '-'}
                </Typography>
              </div>

              <div className="flex justify-between items-center gap-12">
                <Typography variant="body-small" className="text-[#8a8a8b]">
                  Status:
                </Typography>
                <Typography variant="small">
                  {typeof organization.status === 'string' ? organization.status : '-'}
                </Typography>
              </div>
            </div>
          </div>
        )}
      </div>
    </CustomDialog>
  );
};

export default Profile;
