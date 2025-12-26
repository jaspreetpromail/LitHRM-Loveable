import AppAvatar from '@/components/common/app-avatar';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { STATUS_ATTENDANCE } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAttendanceStore, useDialogStore, useEmployeeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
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
import EntitiesNotFound from '@/features/shared/entities-not-found';
import { IAttendance } from '@/types/attendance';
import Container from '@/features/layouts/container';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';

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
  const { onDialogChange, dialogs } = useDialogStore();
  const { entities: employee, setEntities: setEmployee } = useEmployeeStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(items);
  const [loading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;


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
      toast.error(error instanceof Error ? error.message : String(error));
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
      toast.error(error instanceof Error ? error.message : String(error));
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
      toast.error(error instanceof Error ? error.message : String(error));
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
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <div className="flex flex-col gap-4 lg:flex-row lg:justify-between lg:items-center">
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

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('attendances', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox
                      checked={multiSelect.isAllSelected}
                      onCheckedChange={multiSelect.toggleAll}
                    />
                  </TableHeader>
                )}
                <TableHeader 
                className={cn('min-w-40', !hasPermission('attendances', 'bulkDelete') && 'pl-8')}
                >Details</TableHeader>
                <TableHeader className="min-w-40">Date</TableHeader>
                <TableHeader className="min-w-32">Check-In</TableHeader>
                <TableHeader className="min-w-32">Check-out</TableHeader>
                <TableHeader className="min-w-32">Total Hours</TableHeader>
                <TableHeader className="min-w-32">Status</TableHeader>
                <TableHeader className="min-w-32 flex justify-end pr-8 sticky right-0 bg-white">Actions</TableHeader>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={8}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item, index) => {
                  return (
                    <TableRow key={index} className="hover:bg-[#F2F2F2] group">
                      {hasPermission('attendances', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(item)}
                            onCheckedChange={() => multiSelect.toggleItem(item)}
                          />
                        </TableData>
                      )}
                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('attendances', 'bulkDelete') && 'pl-8')}
                      >
                        <div className="flex gap-3 items-center">
                          <AppAvatar src={item?.employee?.imgUrl || item?.imgUrl} name={item?.employee?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="small" className=" font-bold">
                              {item?.employee?.employeeId}
                            </Typography>
                            <Typography variant="table">{item?.employee?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex items-center gap-2">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">{dateUtil(item?.date).format('dd-MM-yyyy')}</Typography>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <span className="text-[#4a4949] text-xs">
                          {item.startTime ? get12hoursFormat(item.startTime) : '--'}
                        </span>                        </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <span className="text-[#4a4949] text-xs">
                          {item.endTime ? get12hoursFormat(item.endTime) : '--'}
                        </span>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs">
                        <span className="text-[#4a4949] text-xs">{item.totalHours || '--'}</span>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <Typography variant="table">{item.status}</Typography>
                      </TableData>

                      <TableData className="text-[#4A4949] text-xs pr-6 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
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
                      </TableData>
                    </TableRow>
                  );
                })
              )}

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={8}>
                    <EntitiesNotFound name="Attendance" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container >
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
    </Fragment >
  );
};
export default AdminAttendance;
