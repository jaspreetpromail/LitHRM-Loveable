import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import {
  useDepartmentsStore,
  useDialogStore,
  useRatingManagementStore,
  useSidebarStore
} from '@/stores';
import { IRatings } from '@/types/leaves';
import cn from '@/utils/cn';
import { useEffect } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddRatings from './components/add-ratings';
import DeleteRatings from './components/delete-ratings';


const RatingManagement = () => {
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
  } = useRatingManagementStore();
  const onSearch = (value: string) => { setFilters({ search: value }) };
  const { entities: department } = useDepartmentsStore();

  const departmentOptions = [
    ...(department?.map((item) => ({ value: item.name, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];

  const fetch = async () => {
    try {
      const response = await search<IRatings>('departmentRatingFactors', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {}
  };

  const onDepSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    setFilters({ departmentName: value });
  };

  const addRatings = () => {
    onDialogChange('addRatings', true);
  };

  const deleteRatings = (item: IRatings) => {
    onDialogChange('deleteRatings', true, item);
  };

  const fetchAgain = () => {
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Rating Management </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 justify-items-center gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect
          title="departments"
          className="w-full"
          placeholder="Filter By Department"
          options={departmentOptions}
          onChange={onDepSelectChange}
        />
        
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={() => addRatings()}>
            + Add Ratings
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
            <thead className="text-basic text-xs">
              <tr className="h-12 border-b">
                <th className="pl-14 font-thin">Factors</th>
                <th className="p-3 font-thin">Values</th>
                <th className="p-3 font-thin">Designation</th>
                <th className="p-3 font-thin">Department</th>
                <th className="font-thin text-end pr-8">Action</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {items.map((item, index) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2]">
                  {
                    <>
                      <td className="pl-14 p-3">
                        <p className="text-[#4a4949] text-xs truncate">{item?.ratingFactor?.factor?.name || 'N/A'}</p>
                      </td>
                      <td className="px-3 py-2">
                        {item?.ratingFactor?.ratingValues?.map((item: any) => (
                          <span key={item?.id} className="text-table text-xs flex gap-1">
                            {item?.ratingName || 'N/A'}
                          </span>
                        ))}
                      </td>
                    </>
                  }

                  <td className="pl-8 p-3">
                    <Typography variant="table">{item?.designation?.name || 'N/A'}</Typography>
                  </td>
                  <td className="p-3">
                    <Typography variant="table">{item?.designation?.department?.name || 'N/A'}</Typography>
                  </td>
                  <td className="pr-8 p-3">
                    <div className="flex gap-4 justify-end">
                      <img className="h-3 w-3 cursor-pointer" src="/images/edit.svg" alt="edit-button" />
                      <img
                        onClick={() => deleteRatings(item.id)}
                        className="h-3 w-3 cursor-pointer"
                        src="/images/trash.svg"
                        alt="delete-btn"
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
      <AddRatings fetchAgain={fetchAgain} dialogKey="addRatings" />
      <DeleteRatings fetchAgain={fetchAgain} dialogKey="deleteRatings" />
    </Fragment>
  );
};
export default RatingManagement;
