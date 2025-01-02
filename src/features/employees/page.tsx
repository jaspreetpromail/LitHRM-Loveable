import { Fragment, useEffect } from 'react';
import { search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import { useEmployeeStore, useLoadingStore } from '@/stores';
import Spinner from '@/components/common/loaders/spinner';
import Pagination from '../shared/pagination';
import { dateUtil } from '@/utils/date';

const Employees = () => {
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
  } = useEmployeeStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const fetch = async () => {
    const response = await search<IEmployee>('profiles', { pageNo, pageSize, query: { ...filters } });
    if (response) setEntities(response);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  if (isLoading) {
    return <Spinner />;
  }
  return (
    <Fragment>
      <div className="bg-[#dee0e2] h-full rounded-lg border">
        <div className="flex justify-between p-5">
          <div className="flex flex-1 gap-5">
            <div className="relative">
              <input type="text" placeholder="Search..." className="h-11 p-3 w-[340px] rounded-lg shadow-md bg-white" />
            </div>

            <div className="bg-[#FFFFFF] shadow-md h-11 w-[193px] pb-6 p-3 rounded-lg flex justify-between">
              <span className="text-[#C5C5C5] text-base">Filter</span>
            </div>
          </div>
          <div>
            <button
              type="submit"
              className="bg-gradient-to-b from-[#FEBE73] to-[#F28F1C] text-white p-6 rounded-lg h-10 flex items-center font-bold text-lg"
            >
              + Add Employee
            </button>
          </div>
        </div>

        <div className="bg-white shadow-lg h-full rounded-lg overflow-y-scroll no-scrollbar">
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
                        <span className="text-sm">{user.employeeId}</span>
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
  );
};

export default Employees;
