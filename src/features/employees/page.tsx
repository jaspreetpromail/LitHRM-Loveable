import { Fragment, useEffect } from 'react';
import { search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import { useEmployeeStore, useLoadingStore } from '@/stores';
import Pagination from '../shared/pagination';
import { dateUtil } from '@/utils/date';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';
import { Button } from '@/components/ui/button';
import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import FilterSelect from '@/components/common/filter-select';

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

  const { requestLoading: isLoading } = useLoadingStore();

  const fetch = async () => {
    const response = await search<IEmployee>('profiles', { pageNo, pageSize, query: { ...filters } });
    if (response) setEntities(response);
  };

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({});
      return;
    }
    setFilters({ search: value });
  };

  const options = [
    { label: 'UI/UX Department', value: 'UI/UX Department' },
    { label: 'Web Development', value: 'web dev' },
    { label: 'Backend', value: 'Backend' },
    { label: 'Android', value: 'Android' },
    { label: 'IOS', value: 'IOS' },
    { label: 'All', value: 'All' },
  ];

  return (
    <Fragment>
      <div className="grid md:grid-cols-2 grid-cols-1 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md p-4 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect className="w-full" placeholder="Filter" options={options} onChange={onSelectChange} />
        <div className="flex justify-end w-full md:col-span-2 items-center col-span-1">
          <Button variant="primary" className="w-max" onClick={() => navigate(Paths.ADD_EMPLOYEE)}>
            + Add Employee
          </Button>
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div className="bg-white shadow-lg h-[calc(100dvh-224px)] px-4 rounded-lg overflow-scroll no-scrollbar">
            <table className="w-full table text-left">
              <thead className="text-[#6D757D] text-sm">
                <tr className="h-16 border-b">
                  <th>Details</th>
                  <th>Designation</th>
                  <th>Contact Details</th>
                  <th>Joined on</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entities.map((user) => (
                  <tr key={user.id} className="hover:bg-[#F2F2F2]">
                    <td className="p-2">
                      <div className="flex gap-3 items-center">
                        <div className="h-10 w-10 rounded-full border border-theme-border p-1">
                          <img
                            src={user.imgUrl || '/images/user.svg'}
                            alt={user.fullName}
                            className="w-full h-full rounded-full"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm">{user.id.slice(0, 6)}</span>
                          <span className=" text-sm ">{user.fullName || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className="text-[#DC6465] text-sm">{user?.designation || 'N/A'}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex flex-col">
                        <span className="text-[#131313] text-xs">{user?.phone || 'N/A'}</span>
                        <span className="text-[#131313] text-xs">{user?.user?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className="text-sm">{dateUtil(user?.dateOfJoining).format('dd-MM-yyyy')}</span>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <img className="h-5 w-5" src="/images/edit.svg" alt="" />
                        <img className="h-5 w-5" src="/images/trash.svg" alt="" />
                      </div>
                    </td>
                  </tr>
                ))}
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
        </Fragment>
      ) : (
        <Loader />
      )}
    </Fragment>
  );
};

export default Employees;
