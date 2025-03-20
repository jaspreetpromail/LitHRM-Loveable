import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useAttendanceStore, useDialogStore, useLoadingStore, useSidebarStore } from '@/stores';
import { IAttendance } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import AddAttendance from './components/add-attendance';
import DeleteAttendance from './components/delete-attendance';
import EditAttendance from './components/edit-attendance';
import Pagination from '../shared/pagination';
import FilterSelect from '@/components/common/filter-select';

const Attendance = () => {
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
  } = useAttendanceStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const [loadingAttendance, setLoadingAttendance] = useState<boolean>(false);

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const addAttendance = () => {
    onDialogChange('addAttendance', true);
  };

  const deleteAttendance = (id: string) => {
    onDialogChange('deleteAttendance', true, id);
  };

  const editAttendance = (item: IAttendance) => {
    onDialogChange('editAttendance', true, item);
  };

  const fetch = async () => {
    try {
      setLoadingAttendance(true);
      const response = await search<IAttendance>('attendances', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoadingAttendance(false);
    }
  };

  const onDepSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    setFilters({ ...filters, departmentName: value });
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  //   const employeeAttendance = [
  //     {
  //       id: 1,
  //       employeeId: '0001',
  //       name: 'mohit',
  //       startTime: '10:00 AM',
  //       endTime: '7:00 PM',
  //       date: '18-03-2025',
  //       status: 'preasent',
  //     },
  //     {
  //       id: 2,
  //       employeeId: '0002',
  //       name: 'jashandeep',
  //       startTime: '10:00 AM',
  //       endTime: '7:00 PM',
  //       date: '18-03-2025',
  //       status: 'Absent',
  //     },
  //     {
  //       id: 3,
  //       employeeId: '0003',
  //       name: 'Balwinder',
  //       startTime: '10:00 AM',
  //       endTime: '7:00 PM',
  //       date: '18-03-2025',
  //       status: 'preasent',
  //     },
  //   ];
  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Attendance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        {/* <FilterSelect
          className="w-full"
          placeholder="Filter By Department"
          // options={departmentOptions}
          onChange={onDepSelectChange}
        /> */}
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
                      <span className="text-[#4a4949] text-xs">
                        {item.startTime ? dateUtil(new Date(item.startTime)).format('hh:mm a') : '--'}
                      </span>
                    </td>

                    <td className="w-max p-2">
                      <span className="text-[#4a4949] text-xs">
                        {new Date(item.endTime).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                      </span>
                    </td>

                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table">{dateUtil(item?.date).format('dd-MM-yyyy')}</Typography>
                      </div>
                    </td>

                    {/* <td className="pl-2 md:pr-4">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          item.status.toLowerCase() === 'preasent'
                            ? 'bg-green-200 text-green-600'
                            : 'bg-red-200 text-red-600'
                        }`}
                      >
                        {item.status.toLowerCase() === 'preasent' ? 'P' : 'A'}
                      </span>
                    </td> */}

                    <td>
                      <Typography variant="table">{item.status}</Typography>
                    </td>

                    <td className="pr-8 p-3 text-end">
                      <div className="flex justify-end gap-4">
                        <img
                          onClick={() => editAttendance(item)}
                          className="h-3 w-3 cursor-pointer"
                          src="/images/edit.svg"
                          alt="edit-button"
                        />
                        <img
                          onClick={() => deleteAttendance(item.id)}
                          className="h-3 w-3 cursor-pointer"
                          src="/images/trash.svg"
                          alt="delete-button"
                        />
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
      <AddAttendance fetchAgain={fetchAgain} dialogKey="addAttendance" />
      <DeleteAttendance fetchAgain={fetchAgain} dialogKey="deleteAttendance" />
      <EditAttendance fetchAgain={fetchAgain} dialogKey="editAttendance" />
    </Fragment>
  );
};
export default Attendance;
