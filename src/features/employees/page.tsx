import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { STATUS } from '@/constants/select-options';
import { useRouteNavigator } from '@/hooks';
import useMultiSelect from '@/hooks/useMultiSelect';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDepartmentsStore, useDialogStore, useEmployeeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { AuthModel } from '@/types/auth';
import { IEmployee } from '@/types/employee';
import { IDepartment } from '@/types/leaves';
import { IPermission } from '@/types/permissions';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import DeleteEmployee from './components/delete-employee';
import UploadFile from './components/uploadFIle';

interface IAccess {
  userId?: string;
}

// const isValidUserId = (id: string | undefined | null): boolean => {
//   return typeof id === 'string' && id.trim().length > 0;
// };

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
  const { onDialogChange } = useDialogStore();
  const { entities: department, setEntities: setDepartment } = useDepartmentsStore();
  const [loadingEmployees, setLoadingEmployees] = useState<boolean>(false);
  const { expanded } = useSidebarStore();
  const { goToRoute } = useRouteNavigator();
  const { hasPermission, setPermissions } = useUserPermissionsStore();
  // const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
  // const [selectAll, setSelectAll] = useState(false);
  const multiSelect = useMultiSelect(entities);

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
      toast.error('Error getting Employees ');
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
      toast.error('Error getting departments');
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
      console.log(error);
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
      console.error(error);
    }
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
      // setSelectedEmployees([]);
      // setSelectAll(false);
    }
  };

  // const handleSelectEmployee = (id: string) => {
  //   if (!isValidUserId(id)) return toast.error('Invalid employee ID');

  //   const updated = selectedEmployees.includes(id)
  //     ? selectedEmployees.filter((empId) => empId !== id)
  //     : [...selectedEmployees, id];

  //   setSelectedEmployees(updated);
  //   setSelectAll(
  //     entities?.every(
  //       (emp) => emp.user?.status !== 'deleted' && isValidUserId(emp.user?.id) && updated.includes(emp.user?.id ?? ''),
  //     ) || false,
  //   );
  // };

  // const handleSelectAll = () => {
  //   if (selectAll) {
  //     setSelectedEmployees([]);
  //     setSelectAll(false);
  //   } else {
  //     const validIds =
  //       entities
  //         ?.filter((emp) => emp.user?.status !== 'deleted' && isValidUserId(emp.user?.id ?? ''))
  //         .map((emp) => emp.user!.id!) || [];
  //     setSelectedEmployees(validIds);
  //     setSelectAll(validIds.length > 0);
  //   }
  // };

  const deleteSelectedEmployees = () => {
    if (!multiSelect.selectedCount) {
      toast.error('No employees selected');
      return;
    }
    const userIds = multiSelect.getSelectedData().map((item) => item.user?.id).filter(Boolean);

    multiSelect.clearSelection();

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

  useEffect(() => {
    return () => {
      setFilters({});
      // setSelectedEmployees([]);
      // setSelectAll(false);
    };
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Employees | Bteam" description="Employees page for Bteam" name="Bteam" type="webapp" />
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
          {/* <CommonSelect
          value={filters?.status || 'active'}
          placeholder="Filter By Status"
          options={STATUS}
          onChange={(value: string) => handleFilterChange('status', value)}
        /> */}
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
      {multiSelect.selectedCount > 0 && hasPermission('users', 'activateUser') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedEmployees}>
            Delete Selected Employees ({multiSelect.selectedCount})
          </Button>
        </div>
      )}
      {!loadingEmployees ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-350px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-243px)] lg:h-[calc(100dvh-240px)] xl:h-[calc(100dvh-180px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox
                      checked={multiSelect.isAllSelected}
                      onCheckedChange={multiSelect.toggleAll}
                      disabled={!hasPermission('users', 'activateUser')}
                    />
                  </th>
                  {/* <th className="pl-5 font-thin"></th> */}
                  <th className="pl-6 p-2 font-thin">Details</th>
                  <th className="p-2 font-thin">Designation</th>
                  <th className="p-2 font-thin">Contact Details</th>
                  <th className="p-2 font-thin">Joined on</th>
                  <th align="center" className="p-2 font-thin">
                    Status
                  </th>
                  {hasAnyActionPermission && (
                    <th align="center" className="p-2 font-thin">
                      Access
                    </th>
                  )}
                  <th className="p-2 pr-5 font-thin text-end"></th>
                </tr>
              </thead>
              <tbody>
                {entities?.map((user) => (
                  <tr
                    key={user.id}
                    onClick={
                      hasPermission('profiles', 'get')
                        ? () => navigate('/employees/employee-details/' + user.id)
                        : undefined
                    }
                    className={`hover:bg-[#F2F2F2] ${hasPermission('profiles', 'get') ? 'cursor-pointer' : ''}`}
                  >
                    <td className="pl-5 p-2">
                      <MultiSelectCheckbox
                        checked={multiSelect.isSelected(user)}
                        onCheckedChange={() => multiSelect.toggleItem(user)}
                        disabled={!hasPermission('users', 'activateUser') || user?.user?.status === 'deleted'}
                      />
                    </td>
                    <td className="pl-5 p-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" src={user?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <Typography variant="small" className=" font-bold">
                            {user.employeeId}
                          </Typography>
                          <Typography variant="table">{user?.user?.fullName || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className="text-[#DC6465] capitalize text-xs w-max">
                        {user?.designation?.name || 'N/A'}
                      </span>
                    </td>
                    <td className="p-2">
                      <div className="flex flex-col break-words w-40">
                        <Typography variant="table">{user?.user?.phone || 'N/A'}</Typography>
                        <Typography variant="table">{user?.user?.email || 'N/A'}</Typography>
                      </div>
                    </td>
                    <td className="gap-2 p-2 w-max">
                      <div className="flex gap-2 justify-right items-center">
                        <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                        <Typography variant="table">{dateUtil(user?.dateOfJoining).format('dd-MM-yyyy')}</Typography>
                      </div>
                    </td>
                    <td align="center" className="p-2">
                      <span
                        className={cn('px-4 py-2 text-xs rounded-2xl capitalize transition-colors', {
                          'bg-red-100 text-red-500 hover:bg-red-200 box-shadow': user?.user?.status === 'deleted',
                          'bg-green-100 text-green-500 hover:bg-green-200 box-shadow': user?.user?.status === 'active',
                        })}
                      >
                        {user?.user?.status}
                      </span>
                    </td>

                    <td align="center" className="p-2">
                      {hasAnyActionPermission && (
                        <Button
                          onClick={(e) => {
                            handleAccessEmployee(user?.user?.id || '');
                            e.stopPropagation();
                          }}
                          disabled={user?.user?.status === 'deleted' || admin_user?.role?.code === 'SUPER_ADMIN'}
                          variant="default"
                          className={cn(
                            'text-xs w-auto rounded-2xl h-8 px-4 flex justify-center items-center capitalize text-center',
                            user?.user?.status === 'deleted'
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
                    </td>

                    <td className="pr-5 p-2 text-end">
                      <div className="flex gap-2">
                        {hasPermission('users', 'activateUser') && (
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
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {entities.length === 0 && (
                  <tr>
                    <td align="center" colSpan={6}>
                      <EntitiesNotFound name="Employees" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Fragment>
      ) : (
        <Loader />
      )}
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
      <UploadFile refetch={fetch} dialogKey="upload-file" />
      <DeleteEmployee dialogKey="deleteEmployee" fetch={fetch} />
    </Fragment>
  );
};
export default Employees;
