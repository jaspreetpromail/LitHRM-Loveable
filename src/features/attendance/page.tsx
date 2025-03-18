import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAttendanceStore, useDialogStore, useLoadingStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import AddAttendance from './components/add-attendance';

const AddProject = () => {
  const { filters, setFilters } = useAttendanceStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const addAttendance = () => {
    onDialogChange('addAttendance', true);
  };

  const employeeAttendance = [
    {
      id: 1,
      employeeId: '0001',
      name: 'mohit',
      startTime: '10:00 AM',
      endTime: '7:00 PM',
      date: '18-03-2025',
      status: 'preasent',
    },
    {
      id: 2,
      employeeId: '0002',
      name: 'jashandeep',
      startTime: '10:00 AM',
      endTime: '7:00 PM',
      date: '18-03-2025',
      status: 'Absent',
    },
    {
      id: 3,
      employeeId: '0003',
      name: 'Balwinder',
      startTime: '10:00 AM',
      endTime: '7:00 PM',
      date: '18-03-2025',
      status: 'preasent',
    },
  ];
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Attendance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 items-end">
          <Button variant="primary" className="w-max" onClick={addAttendance}>
            + Add Attendance
          </Button>
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Details</th>
                  <th className="p-2 font-thin">Start Time</th>
                  <th className="p-2 font-thin">End Time</th>
                  <th className="p-2 font-thin">Date</th>
                  <th className="md:pr-4 p-2 font-thin">Status</th>
                </tr>
              </thead>
              <tbody>
                {employeeAttendance.map((user) => (
                  <tr key={user.name} className="hover:bg-[#F2F2F2]">
                    <td className="pl-6 p-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <Typography variant="small" className=" font-bold">
                            {user.employeeId}
                          </Typography>
                          <Typography variant="table">{user.name || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>

                    <td className="p-2">
                      <span className="text-[#4a4949] text-xs">{user.startTime}</span>
                    </td>

                    <td className="w-max p-2">
                      <h3 className="text-[#4a4949] text-xs">{user.endTime}</h3>
                    </td>

                    <td className="flex items-center gap-2 p-2 w-max">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <div>
                        <span className="text-[#4a4949] text-xs">{user.date}</span>
                      </div>
                    </td>

                    <td className="pl-2 md:pr-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          user.status.toLowerCase() === 'preasent'
                            ? 'bg-green-200 text-green-600'
                            : 'bg-red-200 text-red-600'
                        }`}
                      >
                        {user.status.toLowerCase() === 'preasent' ? 'P' : 'A'}
                      </span>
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
      <AddAttendance dialogKey='addAttendance'/>
    </Fragment>
  );
};
export default AddProject;
