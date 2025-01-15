import { Fragment, useEffect } from 'react';
import { get, search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import { useDialogStore, useEmployeeStore, useLoadingStore, useSidebarStore } from '@/stores';
import Pagination from '../shared/pagination';
import { dateUtil } from '@/utils/date';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';
import { Button } from '@/components/ui/button';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import FilterSelect from '@/components/common/filter-select';
import DeleteEmployee from './components/delete-employee';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import cn from '@/utils/cn';
import Header, { HeaderPageTitle } from '../shared/header';
import { DESIGNATION } from '@/constants/select-options';
import EntitiesNotFound from '../shared/entities-not-found';
import { useAddEmployeeFormStore } from './add-employee/add-employee-form.store';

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
    console.log(response)
  };


  // const fetchEmployeeDetails = async (employeeId) => {
  //   const response = await getEmployeeDetails(employeeId);
  //   if (response) {
  //     console.log('Employee Details:', response);
  //   }
  // };

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({});
      return;
    }
    setFilters({ search: value });
  };

  const deleteEmployee = (id: string) => {
    onDialogChange('deleteEmployee', true, id);
    fetch();
  };

  const handleEditEmployee = async (id?: string) => {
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

  useEffect(() => {
    fetch();
    handleEditEmployee();
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Employees</HeaderPageTitle>
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect className="w-full" placeholder="Filter" options={DESIGNATION} onChange={onSelectChange} />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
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
              <thead className="text-[#6D757D] text-sm">
                <tr className="h-14 border-b">
                  <th className="p-2">Details</th>
                  <th className="p-2">Designation</th>
                  <th className="p-2 w-max">Contact Details</th>
                  <th className="p-2 w-max">Joined on</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {entities.map((user) => (
                  <tr key={user.id} className="hover:bg-[#F2F2F2]">
                    <td className="p-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-theme-border">
                          <AvatarImage className="object-cover object-top" src={user?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                          <span className="text-sm w-max">{user.employeeId}</span>
                          <span className="text-sm w-max">{user?.user?.fullName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className="text-[#DC6465] capitalize text-sm w-max">{user?.designation || 'N/A'}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex flex-col">
                        <span className="text-[#131313] text-xs w-max">{user?.user?.phone || 'N/A'}</span>
                        <span className="text-[#131313] text-xs w-max">{user?.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className="text-sm w-max">{dateUtil(user?.dateOfJoining).format('dd-MM-yyyy')}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-4">
                        <img className="h-4 w-4 cursor-pointer" 
                        src="/images/edit.svg" 
                        alt="edit-button" 
                        onClick={()=>navigate("/employees/employee-details/"+user.id)}
                        />
                        <img
                          onClick={() => deleteEmployee(user?.id)}
                          className="h-4 w-4 cursor-pointer"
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
