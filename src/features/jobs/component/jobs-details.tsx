import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { getById } from '@/http/generic-api';
import { useCardsStore, useDialogStore, useSidebarStore, useTaskStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import cn from '@/utils/cn';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { useActionStore } from './toggle-store';
import { IJobs } from '@/types/applications';

const JobsDetails = () => {
  const { entities: application, filters, pageNo, pageSize, setEntities: setTasks, setFilters, reset } = useTaskStore();
  const { entities: cards, setEntities: setCardList } = useCardsStore();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const [jobs, setJobs] = useState<IJobs | null>(null);
  const { onDialogChange } = useDialogStore();
  const { action, setAction } = useActionStore();
  const jobsId = useParams<{ id: string }>().id!;
  const [viewType, setViewType] = useState<'list' | 'card'>('list');
  const pickId = (item: any) => item._id ?? item.id ?? '';
  const { hasPermission } = useUserPermissionsStore();

  const actionToggle = (value: string) => {
    setAction(value);
    if (value === 'jobs-details') {
      setFilters({});
    }
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const fetchJobs = async () => {
    try {
      if (!hasPermission('jobs', 'get')) {
        return;
      }
      setLoading(true);
      const jobsId = id as string;
      const response = await getById<IJobs>('jobs', jobsId);
      if (response) setJobs(response);
      console.log(response);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [id]);

  useEffect(() => {
    return () => {
      reset();
      setFilters({});
      setAction('jobs-details');
    };
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  //   if (!jobs) {
  //     return <div>Jobs not found</div>;
  //   }

  const showActionColumn = hasPermission('jobsTasks', 'update') || hasPermission('jobsTasks', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>
          {action === 'jobs-details' ? 'Jobs Details' : `${jobs?.title || 'GardenStead'}`}
        </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>

      <div
        className={cn(
          action === 'jobs-task'
            ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-5 justify-items-center gap-3 md:gap-2 xl:gap-0 rounded-t-md px-4 p-3 bg-[#E3E5E7]'
            : ' grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 w-full px-2 py-3 bg-[#E3E5E7]',
        )}
      >
        <div className="w-full h-10 flex bg-white gap- rounded-full relative p-1">
          <span
            className={cn(
              'h-8 z-10 absolute w-[48.5%] duration-300 bg-primary transition-all rounded-full',
              action !== 'jobs-task' ? '' : 'translate-x-full',
            )}
          ></span>

          <label className="flex z-20 text-sm w-full justify-center items-center sm:pl-4 lg:pl-0">
            <input
              onChange={() => actionToggle('jobs-details')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'jobs-details'}
            />
            <span className={cn('transition-colors', action === 'jobs-details' ? 'text-white' : 'text-gray-400')}>
              Jobs Details
            </span>
          </label>
          <label className="flex text-sm z-20 w-full justify-center items-center sm:pl-6 lg:pl-0">
            <input
              onChange={() => actionToggle('jobs-task')}
              type="radio"
              name="status"
              className="hidden peer"
              defaultChecked={action === 'jobs-task'}
            />
            <span className={cn(action === 'jobs-task' ? 'text-white' : 'text-gray-400', 'transition-colors')}>
              Application
            </span>
          </label>
        </div>
      </div>

      <div
        className={cn(
          'bg-white  overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          action !== 'jobs-details'
            ? 'shadow-lg h-[calc(100dvh-220px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-150px)] lg:h-[calc(100dvh-160px)]'
            : 'shadow-lg h-[calc(100dvh-160px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-160px)] lg:h-[calc(100dvh-160px)]',
        )}
      >
        {action === 'jobs-details' && jobs && (
          <div>
            <div className="py-8 px-10 pb-12">
              <Typography variant="body">{jobs.title || '--'}</Typography>
            </div>
            <div className="pt-4 py-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-y-16 gap-x-4 px-10">
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Qualification
                </Typography>
                <Typography variant="small">{jobs?.qualification || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Skills
                </Typography>
                <Typography variant="small">{jobs?.skills || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Job Type
                </Typography>
                <Typography variant="small">{jobs?.jobType || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Min Salary
                </Typography>
                <Typography variant="small">{jobs?.salaryRange?.min}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Max Salary
                </Typography>
                <Typography variant="small">{jobs?.salaryRange?.max}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Experience
                </Typography>
                <Typography variant="small">{jobs?.experienceRequired}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Location
                </Typography>
                <Typography variant="small">{jobs?.location || '--'}</Typography>
              </div>
              <div>
                <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                  Status
                </Typography>
                <span
                  className={cn(
                    'px-4 py-1 rounded-full text-xs font-medium',
                    jobs?.status?.toLowerCase() === 'open' && 'bg-green-100 text-green-600',
                    jobs?.status?.toLowerCase() === 'closed' && 'bg-red-100 text-red-500',
                    jobs?.status?.toLowerCase() === 'paused' && 'bg-yellow-100 text-yellow-600',
                  )}
                >
                  {jobs?.status || '--'}
                </span>
              </div>
            </div>
            <div className="px-10 py-10">
              <Typography variant="body-small" className="text-[#8a8a8b] mb-2">
                Description
              </Typography>
              <Typography variant="small">{jobs?.description || '--'}</Typography>
            </div>
          </div>
        )}
      </div>
    </Fragment>
  );
};

export default JobsDetails;
