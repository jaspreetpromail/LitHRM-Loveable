import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import { Button } from '@/components/ui/button';
import cn from '@/utils/cn';
import { useDialogStore, useRatingStore, useSidebarStore } from '@/stores';
import { useEffect } from 'react';
import { search } from '@/http/generic-api';
import Pagination from '../shared/pagination';
import DebouncedSearchInput from '@/components/common/debounced-input';
import EditFactor from './components/edit-factor';
import AddFactor from './components/add-factor';
import DeleteFactor from './components/delete-factor';
import { IRatingFactor } from '@/types/leaves';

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
    if (value === 'All') {
      setFilters({});
    } else {
      setFilters({ search: value });
    }
  };

  const fetch = async () => {
    try {
      const response = await search<IRatingFactor>('ratingFactors', {
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
        console.log('ratingFactors', response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const deleteFactor = (id: number) => {
    onDialogChange('deleteFactor', true, id);
  };

  const addFactor = () => {
    onDialogChange('addFactor', true);
  };

  const editFactor = (data: IRatingFactor) => {
    onDialogChange('editFactor', true, data);
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  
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
                <th className="pl-10 font-thin">Factors</th>
                <th className="pl-10 font-thin">Department Name</th>
                <th className="font-thin text-end pr-10">Action</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {items?.map((item, index) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2] ">
                  <td className="p-2 pl-6">
                    <span className="text-[#4a4949] w-max text-xs">{index + 1}</span>
                  </td>
                  <td className='pl-10'>
                    <span className="text-[#4a4949] w-max text-xs">{item?.name}</span>
                  </td>
                  <td>
                    <span className="text-[#4a4949] w-max text-xs">{item?.department?.name}</span>
                  </td>
                  <td className="pr-10">
                    <div className="flex gap-4 justify-end">
                      <img
                        onClick={() => editFactor(item)}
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
      <DeleteFactor fetchAgain={fetchAgain} dialogKey="deleteFactor" />
      <EditFactor fetchAgain={fetchAgain} dialogKey="editFactor" />
      <AddFactor fetchAgian={fetchAgain} dialogKey="addFactor" />
    </Fragment>
  );
};
export default RatingFactors;
