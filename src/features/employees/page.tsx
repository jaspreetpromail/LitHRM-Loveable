import AppAvatar from '@/components/common/app-avatar';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { STATUS } from '@/constants/select-options';
import { useRouteNavigator } from '@/hooks';
import useMultiSelect from '@/hooks/useMultiSelect';
import { create, removeBulk, search } from '@/http/generic-api';
import { useAuthStore, useDepartmentsStore, useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { AuthModel } from '@/types/auth';
import { IDepartment } from '@/types/department';
import { IEmployee } from '@/types/employee';
import { IPermission } from '@/types/permissions';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import DeleteEmployee from './components/delete-employee';
import UploadFile from './components/uploadFIle';

interface IAccess {
  userId?: string;
}

const Employees = () => {
  const navigate = useNavigate();
  const { user, admin_user } = useAuthStore();
  const {
    entities,
    pageNo,
    pageSize,
    filters,
    setEntities,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
    setFilters,
  } = useEmployeeStore();
  const { onDialogChange, dialogs } = useDialogStore();
  const { entities: department, setEntities: setDepartment } = useDepartmentsStore();
  const [loadingEmployees, setLoadingEmployees] = useState<boolean>(false);
  const { goToRoute } = useRouteNavigator();
  const { hasPermission, setPermissions } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(entities);
  const [loading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) return;

    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('profiles', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('profiles/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected employees deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setLoadingEmployees(true);
      const response = await search<IEmployee>('profiles', {
        pageNo,
        pageSize,
        query: { status: 'active', ...filters },
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingEmployees(false);
    }
  };

  const uploadFile = () => {
    onDialogChange('upload-file', true);
  };

  const deleteEmployee = (id: string) => {
    onDialogChange('deleteEmployee', true, { id });
  };

  const departmentOptions = [
    ...(department?.map((item) => ({ value: item.name, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];

  const fetchDepartment = async () => {
    try {
      if (!hasPermission('departments', 'search')) {
        return;
      }
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const { access_login } = useAuthStore();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleAccessEmployee = async (id: string) => {
    const payload = {
      userId: id,
    };
    try {
      if (!hasPermission('auths', 'accessEmployee')) {
        return;
      }
      setLoadingId(id);
      const response = await create<IAccess, AuthModel>('auths/access/employee', payload);
      if (response) {
        access_login(response);
        fetchPermissions();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingId(null);
    }
  };

  const fetchPermissions = async () => {
    try {
      const response = await search<IPermission>('permissions', {
        serverPaging: false,
      });
      if (response) {
        setPermissions(response.items);
        goToRoute('/dashboard');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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

  useEffect(() => {
    if (hasPermission('profiles', 'search')) {
      fetch();
    }
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    if (hasPermission('departments', 'search')) {
      fetchDepartment();
    }
  }, []);

  const hasAnyActionPermission = hasPermission('auths', 'accessEmployee');
  // const canDeleteEmployee = hasPermission('users', 'activateUser');

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Employees | Bteam" description="Employees page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        {multiSelect.selectedCount === 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
            <DebouncedSearchInput
              className="w-full"
              onSearch={(value: string) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <FilterSelect
              title="Departments"
              className="w-full mr-2"
              placeholder="Filter By Department"
              options={departmentOptions}
              onChange={(value) => handleFilterChange('departmentName', value)}
            />
            <FilterSelect
              title="Status"
              className="w-full mr-2"
              placeholder="Filter By Status"
              options={STATUS}
              onChange={(value) => handleFilterChange('status', value)}
            />
            <div className="flex flex-col md:flex-row items-center justify-end w-full gap-2 lg:col-span-5 xl:col-span-1">
              {hasPermission('profiles', 'importEmployees') && (
                <Button variant="primary" className="w-max" onClick={uploadFile}>
                  Import
                </Button>
              )}
              {hasPermission('users', 'create') && (
                <Button variant="primary" className="w-max" onClick={() => navigate(Paths.ADD_EMPLOYEE)}>
                  + Add Employee
                </Button>
              )}
            </div>
          </div>
        )}
        {multiSelect.selectedCount > 0 && hasPermission('profiles', 'bulkDelete') && (
          <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
            <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
              Delete Selected Employees ({multiSelect.selectedCount})
            </Button>
          </div>
        )}

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                {hasPermission('profiles', 'bulkDelete') && (
                  <TableHeader className="pl-8 min-w-20 sticky left-0 bg-white">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </TableHeader> 
                )}
                <TableHeader 
                className={cn('min-w-40', !hasPermission('profiles', 'bulkDelete') && 'pl-8')}
                >Details</TableHeader>
                <TableHeader className="min-w-40">Designation</TableHeader>
                <TableHeader className="min-w-40">Contact Details</TableHeader>
                <TableHeader className="min-w-40">Joined on</TableHeader>
                <TableHeader className="min-w-32">Status</TableHeader>
                {hasAnyActionPermission && <TableHeader className="min-w-32">Access</TableHeader>}
                {hasAnyActionPermission && (
                  <TableHeader className="min-w-20 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
                )}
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
                entities?.map((user) => {
                  return (
                    <TableRow
                      key={user.id}
                      className={`hover:bg-[#F2F2F2] group ${hasPermission('profiles', 'get') ? 'cursor-pointer' : ''}`}
                      onClick={
                        hasPermission('profiles', 'get')
                          ? () => navigate('/employees/employee-details/' + user.id)
                          : undefined
                      }
                    >
                      {hasPermission('profiles', 'bulkDelete') && (
                        <TableData className="pl-8 text-[#4A4949] text-xs capitalize sticky left-0 bg-white group-hover:bg-[#F2F2F2]">
                          <MultiSelectCheckbox
                            checked={multiSelect.isSelected(user)}
                            onCheckedChange={() => multiSelect.toggleItem(user)}
                          />
                        </TableData>
                      )}

                      <TableData 
                      className={cn('text-[#4A4949] text-xs', !hasPermission('profiles', 'bulkDelete') && 'pl-8')}
                      >
                        <div className="flex gap-3 items-center">
                          <AppAvatar src={user?.imgUrl} name={user?.user?.fullName} />
                          <div className="flex flex-col">
                            <Typography variant="small" className=" font-bold">
                              {user.employeeId}
                            </Typography>
                            <Typography variant="table">{user?.user?.fullName || 'N/A'}</Typography>
                          </div>
                        </div>
                      </TableData>

                      {/* Monthly */}
                      <TableData className="text-[#4A4949] text-xs">
                        <span className="text-[#DC6465] capitalize text-xs w-max">
                          {user?.designation?.name || 'N/A'}
                        </span>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex flex-col break-words w-40">
                          <Typography variant="table">{user?.user?.phone || 'N/A'}</Typography>
                          <Typography variant="table">{user?.user?.email || 'N/A'}</Typography>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <div className="flex gap-2 justify-right items-center">
                          <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                          <Typography variant="table">{dateUtil(user?.dateOfJoining).format('dd-MM-yyyy')}</Typography>
                        </div>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <span
                          className={cn('px-4 py-2 text-xs rounded-2xl capitalize transition-colors', {
                            'bg-red-100 text-red-500 hover:bg-red-200 box-shadow': user?.user?.status === 'inactive',
                            'bg-green-100 text-green-500 hover:bg-green-200 box-shadow':
                              user?.user?.status === 'active',
                          })}
                        >
                          {user?.user?.status}
                        </span>
                      </TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        {hasAnyActionPermission && (
                          <Button
                            onClick={(e) => {
                              handleAccessEmployee(user?.user?.id || '');
                              e.stopPropagation();
                            }}
                            disabled={user?.user?.status === 'inactive' || admin_user?.role?.code === 'SUPER_ADMIN'}
                            variant="default"
                            className={cn(
                              'text-xs w-auto rounded-2xl h-8 px-4 flex justify-center items-center capitalize text-center',
                              user?.user?.status === 'inactive'
                                ? 'text-gray-500 bg-gray-100 cursor-not-allowed box-shadow'
                                : 'text-green-500 bg-green-100 hover:bg-green-200 box-shadow',
                              admin_user?.role?.code === 'SUPER_ADMIN' && '',
                            )}
                          >
                            Access
                            {loadingId === user?.user?.id && (
                              <span className="ml-2 w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-green-900" />
                            )}
                          </Button>
                        )}
                      </TableData>

                      {/* Actions */}
                      {hasAnyActionPermission && (
                        <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                          <div className="flex gap-2 justify-end pr-6">
                            {/* {hasAnyActionPermission && user?.user?.status !== 'inactive' && ( */}
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-500 text-red-500"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteEmployee(user.user!.id!);
                                }}
                              >
                                <Trash size={16} />
                              </Button>
                            {/* )} */}
                          </div>
                        </TableData>
                      )}
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={8}>
                    <EntitiesNotFound name="Employees" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container>
      {!loadingEmployees && (
        <Pagination
          pageNo={pageNo}
          pageSize={pageSize}
          totalRecords={totalRecords}
          isNextDisabled={isNextDisabled}
          isPrevDisabled={isPrevDisabled}
          setPageNumber={setPageNumber}
          setPageSize={setPageSize}
        />
      )}
      {dialogs['upload-file'] && <UploadFile refetch={fetch} dialogKey="upload-file" />}
      {dialogs['deleteEmployee'] && <DeleteEmployee dialogKey="deleteEmployee" fetch={fetch} />}
    </Fragment>
  );
};
export default Employees;
