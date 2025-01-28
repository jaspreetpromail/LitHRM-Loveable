import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import { Button } from '@/components/ui/button';
import cn from '@/utils/cn';
import { useDialogStore, useRatingStore, useSidebarStore } from '@/stores';
import { useEffect } from 'react';
import { IDepartment } from '@/types/employee';
import { search } from '@/http/generic-api';
import Pagination from '../shared/pagination';
import DebouncedSearchInput from '@/components/common/debounced-input';
import DeleteEmployee from './components/delete-employee';
import EditFactor from './components/edit-factor';
import AddFactor from './components/add-factor';

const RatingFactors = () => {
  const { onDialogChange } = useDialogStore();
  const { expanded } = useSidebarStore();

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
  } = useRatingStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const fetch = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
        console.log('departments', response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const deleteFactor = (id: string) => {
    onDialogChange('deleteFactor', true, id);
    fetch();
  };

  const addFactor = () => {
    onDialogChange('addFactor', true);
    fetch();
  };

  const editFactor = (id: string) => {
    onDialogChange('editFactor', true, id);
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  const factors = [
    {
      id:1,
      srNo:1,
      name: 'Timeliness: Meeting deadlines and managing schedules well.',
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Rating Factors</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={addFactor}>
            + Add Factor
          </Button>
        </div>
      </div>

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
                <th className="pl-6 font-thin">Sr.No</th>
                <th className="pl-2 font-thin w-1/3">Factors</th>
                <th className="pl-2 font-thin w-1/4"></th>
              </tr>
            </thead>
            <tbody className="w-max">
            {items.map((item, index) => (
                <tr key={item} className="hover:bg-[#F2F2F2] ">
                  <td className="p-2 pl-8">
                    <span className="text-[#4a4949] w-max text-xs">{index + 1}</span>
                  </td>
                  {factors.map((factor)=>(
                    <td key={factor.id} className="p-2 pr-10 break-words w-1/3">
                    <span className="text-[#4a4949] w-max text-xs">{factor.name}</span>
                  </td>
                  ))}
                  

                    <td className="p-2 pl-28">
                      <div className="flex gap-5">
                        <img
                          onClick={() => editFactor(item.id)}
                          className="h-3 w-3 cursor-pointer"
                          src="/images/edit.svg"
                          alt="edit-button"
                        />
                        <img
                          onClick={() => deleteFactor(item.id)}
                          className="h-3 w-3 cursor-pointer"
                          src="/images/trash.svg"
                          alt=""
                        />
                      </div>
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Fragment>
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      <DeleteEmployee dialogKey="deleteFactor" />
      <EditFactor dialogKey="editFactor" />
      <AddFactor dialogKey='addFactor'/>
    </Fragment>
  );
};
export default RatingFactors;
