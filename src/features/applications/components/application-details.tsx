import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Separator } from '@/components/ui/separator';
import EmployeeManagementTabs from '@/features/employees/employee-details/components/employee-management-tabs';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById } from '@/http/generic-api';
import { useDialogStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ApplicationsType } from '@/types/applications';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { Fragment } from 'react/jsx-runtime';
import { useActionStore } from './application-store';
import { Paperclip } from 'lucide-react';
import ApplicationsTabs from './applications-tabs';
import Rounds from './interview-rounds';

const ApplicationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();
  const hasViewPermission = hasPermission('profiles', 'get');
  const [application, setApplication] = useState<ApplicationsType | null>(null);
  const { action, setAction } = useActionStore();

  const fetchProjects = async () => {
    try {
      if (!hasPermission('applications', 'get')) {
        return;
      }
      setLoading(true);
      const applicationId = id as string;
      const response = await getById<ApplicationsType>('applications', applicationId);
      if (response) setApplication(response);
      console.log(response);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [id]);

  useEffect(() => {
    return () => {
      setAction('applications-details');
    };
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Details</HeaderPageTitle>
      </Header>
      {loading ? (
        <div className="h-96 flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div
          className={cn(
            'bg-white mt-[2px] rounded-xl box-shadow h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="flex gap-4 items-center p-4">
            <img src="/images/a-user.svg" className="h-12 w-12" />
            <Typography variant="body-small" className="font-medium">
              {application?.candidateName || 'N/a'}
            </Typography>
          </div>
          <div className="flex flex-col md:flex-row gap-8 py-4 px-6">
            <div className="flex gap-2 items-center">
              <img src="/images/a-email.svg" className="h-5 w-5" />
              <Typography variant="small">{application?.email || '--'}</Typography>
            </div>
            <div className="flex gap-2 items-center">
              <img src="/images/a-phone.svg" className="h-5 w-5" />
              <Typography variant="small">{application?.phone || '--'}</Typography>
            </div>
            <div className="flex gap-2 items-center">
              <img src="/images/a-calendar.svg" className="h-5 w-5" />
              <Typography variant="small">{dateUtil(application?.createdAt).format('dd-MM-yyyy') || '--'}</Typography>
            </div>
            <div className="flex gap-2 items-center">
              <img src="/images/a-resume.svg" className="h-5 w-5" />
              {application?.resumeUrl ? (
                <a
                  href={application.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary text-xs underline"
                >
                  View Resume
                </a>
              ) : (
                '--'
              )}
            </div>
          </div>

          <div className="flex px-6 items-center py-2">
            <div className="flex items-center">
              <div className="bg-primary h-2 w-2 rounded-full" />
              <div className="bg-primary h-[1px] w-3" />
            </div>
            <Typography variant="body" className="font-medium">
              Other Details
            </Typography>
          </div>

          <div className="py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-2 gap-x-4 px-10">
            <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Job name
              </Typography>
              <Typography variant="small"> {application?.job?.title || 'N/A'}</Typography>
            </div>
            <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Status
              </Typography>
              <Typography variant="small"> {application?.status || 'N/a'}</Typography>
            </div>
            <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Referrer Name
              </Typography>
              <Typography variant="small"> {application?.referrerName || 'N/a'}</Typography>
            </div>
            {/* <div>
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Status
              </Typography>
              <Typography variant="small"> {application?.status || 'N/a'}</Typography>
            </div> */}
          </div>

          <Separator className="my-4" />
          <ApplicationsTabs id={id || ''} />
        </div>
      )}
    </Fragment>
  );
};

export default ApplicationDetails;
