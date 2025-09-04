import Datepicker from '@/components/common/date-picker';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { STATUS_ATTENDANCE } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import { get, search } from '@/http/generic-api';
import { useAttendanceStore, useAuthStore, useDialogStore, useEmployeeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IWeeklyData } from '@/types/attandance';
import { IAttendance, IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil, get12hoursFormat } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import AddAttendance from '../components/add-attendance';
import AttendanceCalendar from '../components/attendance-calendar';
import { useAttendanceCalendarStore } from '../components/attendance-store';
import DeleteAttendance from '../components/delete-attendance';
import EditAttendance from '../components/edit-attendance';
import UploadFile from '../components/upload-file';
import WeeklyWorkChart from '../components/weekly-work-chart';

const CommonAttendance = () => {
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Attendance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <Tabs defaultValue="list" className="w-full">
        <TabsList className="flex gap-4 mb-6">
          <TabsTrigger value="list" className="px-4 py-2 rounded-md">
            List
          </TabsTrigger>
          <TabsTrigger value="my" className="px-4 py-2 rounded-md">
            My
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <AdminAttendance />
        </TabsContent>
        <TabsContent value="my">
          <EmployeeAttendance />
        </TabsContent>
      </Tabs>
    </Fragment>
  );
};

const EmployeeAttendance = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();
  const [employeeAttendance, setEmployeeAttendance] = useState<IWeeklyData | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const { currentMonthDate } = useAttendanceCalendarStore();
  const { hasPermission } = useUserPermissionsStore();

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'getMyProfile')) {
        return;
      }
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response && response.id) {
        if (currentMonthDate) fetch(response.id);
        setEmployeeId(response.id);
      }
    } catch (error) {
      toast.error('Error getting Employees');
    } finally {
      setLoading(false);
    }
  };

  const fetch = async (id: string) => {
    try {
      if (!hasPermission('attendances', 'employeeAttendance')) {
        return;
      }
      setLoading(true);
      const response = await search<IWeeklyData>(
        'attendances/employee',
        { query: { date: currentMonthDate ? currentMonthDate : new Date() } },
        id,
      );
      if (response) setEmployeeAttendance(response as IWeeklyData);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get employee Attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('attendances', 'employeeAttendance')) fetchEmployee();
  }, []);

  useEffect(() => {
    if (employeeId && hasPermission('attendances', 'employeeAttendance')) fetch(employeeId);
  }, [currentMonthDate, employeeId]);

  return (
    <Fragment>
      <SEO title="Attendance | Bteam" description="Attendance page for Bteam" name="Bteam" type="webapp" />

      <Fragment>
        <div
          className={cn(
            'flex flex-col justify-between bg-gray-100 rounded-lg shadow-lg h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] xl:h-[calc(100dvh-110px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="flex flex-col lg:flex-row mr-8">
            <div className="">
              <AttendanceCalendar />
            </div>
            <div className="mr-8 lg:mr-0 ml-6 md:ml-1 ">
              <WeeklyWorkChart />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 py-6">
            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex lg:h-[80px] xl:h-[80px] 2xl:h-[80px] items-center justify-center gap-2 p-2 bg-white rounded-xl shadow-md text-center transition-transform hover:scale-[1.02]">
                <img src="/images/attendance-ic.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.weeklyWorkingDays}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Days Present this week
                </Typography>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex items-center justify-center gap-2 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
                <img src="/images/g-clock-ic.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.weeklyWorkingHours}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Hours Worked this week
                </Typography>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex items-center justify-center gap-2 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
                <img src="/images/r-clock-1c.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.missedCheckIn}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Missed Check-in this week
                </Typography>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex items-center justify-center gap-2 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
                <img src="/images/r-clock-1c.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.missedCheckOut}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Missed Check-out this week
                </Typography>
              </div>
            )}
          </div>
        </div>
      </Fragment>
    </Fragment>
  );
};

const LoadingSkeleton = ({ className }: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn('animate-pulse rounded-md bg-gray-500/10 w-full h-10 xl:h-24', className)} />;
};

const AdminAttendance = () => {
  const {
    entities: items,
    pageNo,
    pageSize,
    filters,
    setFilters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
    reset,
  } = useAttendanceStore();
  const user = useAuthStore((store) => store.user);
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const { entities: employee, setEntities: setEmployee } = useEmployeeStore();

  const { hasPermission } = useUserPermissionsStore();

  const addAttendance = () => {
    onDialogChange('addAttendance', true);
  };

  const uploadFile = () => {
    onDialogChange('upload-file', true);
  };

  const deleteAttendance = (id: string) => {
    onDialogChange('deleteAttendance', true, id);
  };

  const fetch = async () => {
    try {
      if (!hasPermission('attendances', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IAttendance>('attendances', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error fetching attendance:');
    } finally {
      setLoading(false);
    }
  };

  const empOptions = [
    ...(employee?.map((item) => ({ value: item?.id, label: item?.fullName })) || []),
    { value: 'all', label: 'All' },
  ];

  const fetchEmployees = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployee(response);
      }
    } catch (error) {
      toast.error('Error getting Employees ');
    } finally {
      setLoading(false);
    }
  };

  const onEmpSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({ ...filters, employeeId: '' });
      return;
    }
    setFilters({ ...filters, employeeId: value });
  };

  const filterStatus = (value: string) => {
    if (value === 'all') {
      setFilters({ ...filters, status: '' });
      return;
    }
    setFilters({ ...filters, status: value });
  };

  const onDateChange = (value?: Date) => {
    const date = dateUtil(value).format('yyyy-MM-dd');
    if (value) {
      setFilters({ ...filters, date: date });
    } else {
      setFilters({ ...filters, date: '' });
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    if (hasPermission('attendances', 'search')) {
      fetchEmployees();
    }
  }, []);

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  return (
    <Fragment>
      <SEO title="Attendance | Bteam" description="Attendance page for Bteam" name="Bteam" type="webapp" />
      <div
        className={cn(
          'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center md:justify-items-start gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]',
        )}
      >
        <FilterSelect
          className="w-full"
          placeholder="Filter By Status"
          options={STATUS_ATTENDANCE}
          onChange={filterStatus}
        />

        <FilterSelect
          className="w-full"
          placeholder="Filter By Employees"
          options={empOptions}
          onChange={onEmpSelectChange}
        />
        <div className={cn('flex items-center justify-between lg:justify-end xl:justify-start w-full gap-2 ')}>
          <Datepicker callback={(data) => onDateChange(data)} />
        </div>
        <div className="flex flex-col md:flex-row items-center justify-end w-full gap-2 lg:col-span-3 xl:col-span-1">
          {hasPermission('attendances', 'importAttendance') && (
            <Button variant="primary" className="w-max" onClick={uploadFile}>
              Import
            </Button>
          )}
          {hasPermission('attendances', 'create') && (
            <Button variant="primary" className="w-max" onClick={addAttendance}>
              + Add Attendance
            </Button>
          )}
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-390px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-240px)] lg:h-[calc(100dvh-240px)] xl:h-[calc(100dvh-180px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Details</th>
                  <th className="p-2 font-thin">Date</th>
                  <th className="p-2 font-thin">Check-In</th>
                  <th className="p-2 font-thin">Check-out</th>
                  <th className="p-2 font-thin">Total Hours</th>
                  <th className="md:pr-4 p-2 font-thin">Status</th>
                  <th className="pr-8 p-2 font-thin text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={index} className="hover:bg-[#F2F2F2]">
                    <td className="pl-6 p-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" src={item?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <Typography variant="small" className=" font-bold">
                            {item?.employee?.employeeId}
                          </Typography>
                          <Typography variant="table">{item?.employee?.fullName || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table">{dateUtil(item?.date).format('dd-MM-yyyy')}</Typography>
                      </div>
                    </td>

                    <td className="p-2">
                      <span className="text-[#4a4949] text-xs">
                        {item.startTime ? get12hoursFormat(item.startTime) : '--'}
                      </span>
                    </td>

                    <td className="w-max p-2">
                      <span className="text-[#4a4949] text-xs">
                        {item.endTime ? get12hoursFormat(item.endTime) : '--'}
                      </span>
                    </td>

                    <td>
                      <span className="text-[#4a4949] text-xs">{item.totalHours || '--'}</span>
                    </td>

                    <td className="p-2">
                      <Typography variant="table">{item.status}</Typography>
                    </td>

                    <td className="pr-8 p-3 text-end">
                      <div className="flex justify-end gap-4">
                        {hasPermission('attendances', 'update') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            onClick={() => onDialogChange('editAttendance', true, item)}
                            className="border-primary"
                          >
                            <Edit size={16} />
                          </Button>
                        )}
                        {hasPermission('attendances', 'delete') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={() => deleteAttendance(item.id)}
                          >
                            <Trash size={16} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      {dialogs['upload-file'] && <UploadFile refetch={fetch} dialogKey="upload-file" />}
      {dialogs['addAttendance'] && <AddAttendance fetchAgain={fetch} dialogKey="addAttendance" />}
      {dialogs['deleteAttendance'] && <DeleteAttendance fetchAgain={fetch} dialogKey="deleteAttendance" />}
      {dialogs['editAttendance'] && <EditAttendance fetchAgain={fetch} dialogKey="editAttendance" />}
    </Fragment>
  );
};

export default CommonAttendance;
