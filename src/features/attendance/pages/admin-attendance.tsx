import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { STATUS_ATTENDANCE } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAttendanceStore, useAuthStore, useDialogStore, useEmployeeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IAttendance, IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil, get12hoursFormat } from '@/utils/date';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import AddAttendance from '../components/add-attendance';
import DeleteAttendance from '../components/delete-attendance';
import EditAttendance from '../components/edit-attendance';
import UploadFile from '../components/upload-file';
import AppAvatar from '@/components/common/app-avatar';

interface RangeValue {
  from: Date | undefined;
  to: Date | undefined;
}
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
  } = useAttendanceStore();
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const { entities: employee, setEntities: setEmployee } = useEmployeeStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(items);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No attendance selected');
      return;
    }

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('attendances', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('attendances/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected attendance deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete attendance');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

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
        query: { ...filters, fromDate: filters.fromDate || '', toDate: filters.toDate || '' },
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

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({
          ...filters,
          [key]: key === 'date' ? dateUtil(value).format('yyyy-MM-dd') : value,
        });
      }
    }
  };

  const handleDateRangeChange = (date?: Date | any) => {
    let fromDate = '';
    let toDate = '';

    if (date instanceof Date) {
      fromDate = dateUtil(date).format('yyyy-MM-dd');
    } else if (date && 'from' in date) {
      fromDate = date.from ? dateUtil(date.from).format('yyyy-MM-dd') : '';
      toDate = date.to ? dateUtil(date.to).format('yyyy-MM-dd') : '';
    }

    setFilters({
      ...filters,
      fromDate,
      toDate,
    });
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
      <Header>
        <HeaderPageTitle>Attendance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Attendance | Bteam" description="Attendance page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
       <div className="rounded-t-md px-4 py-3 bg-[#E3E5E7]">
  {/* Combined Responsive Layout */}
  <div className="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-center">
    
    {/* Filters Section */}
    <div className="flex flex-col gap-4 sm:flex-row lg:gap-4">
      <FilterSelect
        className="w-full sm:flex-1 lg:w-48"
        placeholder="Filter By Employees"
        options={empOptions}
        onChange={(value) => handleFilterChange('employeeId', value)}
      />
      <FilterSelect
        className="w-full sm:flex-1 lg:w-48"
        placeholder="Filter By Status"
        options={STATUS_ATTENDANCE}
        onChange={(value) => handleFilterChange('status', value)}
      />
    </div>

    <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 sm:justify-end">
      {hasPermission('attendances', 'importAttendance') && (
        <Button 
          variant="primary" 
          className="w-full sm:w-auto sm:px-6 lg:flex-shrink-0" 
          onClick={uploadFile}
        >
          Import
        </Button>
      )}
      {hasPermission('attendances', 'create') && (
        <Button 
          variant="primary" 
          className="w-full sm:w-auto sm:px-6 lg:whitespace-nowrap" 
          onClick={addAttendance}
        >
          + Add Attendance
        </Button>
      )}
    </div>
    
  </div>
</div>
      )}

      {multiSelect.selectedCount > 0 && hasPermission('attendances', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Attendances ({multiSelect.selectedCount})
          </Button>
        </div>
      )}

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-343px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-240px)] lg:h-[calc(100dvh-180px)] xl:h-[calc(100dvh-180px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  {hasPermission('attendances', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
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
                    {hasPermission('attendances', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
                    <td className="pl-6 p-2">
                      <div className="flex gap-3 items-center">
                        {/* <Avatar className="border border-primary">
                          <AvatarImage className="object-cover object-top" src={item?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar> */}
                        <AppAvatar src={item?.employee?.imgUrl || item?.imgUrl} name={item?.employee?.fullName} />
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
export default AdminAttendance;
