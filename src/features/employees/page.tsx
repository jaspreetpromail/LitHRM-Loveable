import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Paths } from '@/constants';
import { DESIGNATION, STATUS } from '@/constants/select-options';
import { get, search } from '@/http/generic-api';
import { useDepartmentsStore, useDesignationOptionsStore, useDialogStore, useEmployeeStore, useLoadingStore, useSidebarStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Fragment, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import { useAddEmployeeFormStore } from './add-employee/add-employee-form.store';
import DeleteEmployee from './components/delete-employee';
import { IDepartment, IDesignation } from '@/types/leaves';

const Employees = () => {
  const navigate = useNavigate();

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
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();

  const { setFormData, resetFormData } = useAddEmployeeFormStore();

  const fetch = async () => {
    const response = await search<IEmployee>('profiles', { pageNo, pageSize, query: { ...filters } });
    if (response) setEntities(response);
    console.log(response);
  };

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const onDepSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    setFilters({ search: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    // setFilters({ search: value });
    // if (value === 'All') {
    //     setFilters(prevFilters => ({ ...prevFilters, status: undefined }));
    // } else {
    //     setFilters(prevFilters => ({ ...prevFilters, status: value }));
    // }
};



  const deleteEmployee = (id: string) => {
    onDialogChange('deleteEmployee', true, id);
    fetch();
  };

  const handleEditEmployee = async (id: string) => {
    if (id) {
      const response = await get<IEmployee>('profiles', { id });

      const data = {
        personal: {
          fullName: response?.fullName,
          email: response.user?.email,
          phone: response.user?.phone,
          bloodGroup: response.bloodGroup,
          dob: response.dob,
          address: response.address,
        },
        taxInfo: {
          ...response.taxInformation,
        },
      };

      setFormData({ personalInfo: data.personal, taxInfo: data.taxInfo });
      navigate('edit-employee' + '/' + id);
    } else {
      resetFormData();
    }
  };
  const { entities: department, setEntities: setDepartment  } = useDepartmentsStore();

  const departmentOptions = [
    ...department?.map((item) => ({ value: item.name, label: item?.name })) || [],
    { value: 'all', label: 'All' }
  ];

  const fetchDepartment = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
     
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  console.log(entities);
  useEffect(() => {
    fetch();
    fetchDepartment()
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect title='departments'  className="w-full" placeholder="Filter" options={departmentOptions} onChange={onDepSelectChange} />
        <FilterSelect className="w-full" placeholder="Filter" options={STATUS} onChange={onSelectChange} />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-1 items-end">
          <Button variant="primary" className="w-max" onClick={() => navigate(Paths.ADD_EMPLOYEE)}>
            + Add Employee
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
                  <th className="pl-9 font-thin">Details</th>
                  <th className="font-thin">Designation</th>
                  <th className="font-thin">Contact Details</th>
                  <th className="font-thin">Joined on</th>
                  <th className="font-thin">Status</th>
                  <th className="font-thin"></th>
                </tr>
              </thead>
              <tbody>
                {entities?.map((user) => (
                  <tr
                    onClick={() => navigate('/employees/employee-details/' + user.id)}
                    key={user.id}
                    className="hover:bg-[#F2F2F2] w-max"
                  >
                    <td className="p-2">
                      <div className="flex gap-3 items-center pl-5">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" src={user?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-xs font-bold w-max">{user.employeeId}</span>
                          <span className="text-xs text-[#5c5b5b] w-max">{user?.user?.fullName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className="text-[#DC6465] capitalize text-xs w-max">{user?.designation?.name || 'N/A'}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex flex-col break-words w-1/2">
                        <span className="text-[#4a4949] text-xs w-max">{user?.user?.phone || 'N/A'}</span>
                        <span className="text-[#4a4949] text-xs">{user?.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="flex items-center gap-2 pt-5 p-2">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <span className="text-xs w-max text-[#4a4949]">
                        {dateUtil(user?.dateOfJoining).format('dd-MM-yyyy')}
                      </span>
                    </td>
                    <td>
                      <span className="p-2 text-xs text-[#4a4949]">{user?.user?.status}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-3">
                        <img className="h-3 w-3 cursor-pointer" src="/images/edit.svg" alt="edit-button" />
                        <img
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteEmployee(user.id);
                          }}
                          className="h-3 w-3 cursor-pointer"
                          src="/images/trash.svg"
                          alt=""
                        />
                      </div>
                    </td>
                  </tr>
                ))}
                {entities.length === 0 && (
                  <tr>
                    <td align="center" colSpan={4}>
                      <EntitiesNotFound name="Employees" />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            pageNo={pageNo}
            pageSize={pageSize}
            totalRecords={totalRecords}
            isNextDisabled={isNextDisabled}
            isPrevDisabled={isPrevDisabled}
            setPageNumber={setPageNumber}
            setPageSize={setPageSize}
          />
          <DeleteEmployee dialogKey="deleteEmployee" />
        </Fragment>
      ) : (
        <Loader />
      )}
    </Fragment>
  );
};

export default Employees;
