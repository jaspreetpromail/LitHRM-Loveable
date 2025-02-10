import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { useDesignationStore, useDialogStore, useRatingManagementStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { search } from '@/http/generic-api';
import { IRatings } from '@/types/leaves';
import { useEffect } from 'react';
import Pagination from '../shared/pagination';
import AddRatings from './components /add-ratings';
import DeleteRatings from './components /delete-ratings';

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

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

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
    } catch (error) {
      console.log('error', error);
    }
  };

  const addratings = () => {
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


  //   {
  //     id: 1,
  //     srNo: 1,
  //     factors: 'Quality of Work',
  //     values: 'Excellent',
  //     department: 'Engineering',
  //     designation: 'Software Engineer',
  //   },
  //   {
  //     id: 2,
  //     srNo: 2,
  //     factors: 'Communication',
  //     values: 'Good',
  //     department: 'Marketing',
  //     designation: 'Marketing Manager',
  //   },
  //   {
  //     id: 3,
  //     srNo: 3,
  //     factors: 'Punctuality',
  //     values: 'Average',
  //     department: 'HR',
  //     designation: 'HR Manager',
  //   },
  //   {
  //     id: 4,
  //     srNo: 4,
  //     factors: 'Teamwork',
  //     values: 'Excellent',
  //     department: 'Sales',
  //     designation: 'Sales Executive',
  //   },
  //   {
  //     id: 5,
  //     srNo: 5,
  //     factors: 'Problem Solving',
  //     values: 'Good',
  //     department: 'Engineering',
  //     designation: 'Tech Lead',
  //   },
  // ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Rating Management </HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={addratings}>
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
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b w-full">
                <th className="pl-5 font-thin">Sr.No</th>
                <th className="font-thin">Factors</th>
                <th className="font-thin">Values</th>
                <th className="font-thin">Designation</th>
                <th className="font-thin">Department</th>
                <th className="text-right font-thin pr-7">Action</th>
              </tr>
            </thead>
            <tbody className="w-max">
              {items.map((item, index) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2] ">
                  <td className="p-2 pl-5">
                    <span className="text-[#4a4949] w-max text-xs">{index + 1}</span>
                  </td>

                  {item?.ratingFactors?.map((item: any) => (
                    <>
                      <td className="py-2">
                        <p className="text-[#4a4949] w-max text-xs truncate">{item?.ratingFactor?.name}</p>
                      </td>
                      <td className="py-2 flex gap-1">
                        {item?.ratingValues?.map((item: any) => (
                          <span className="text-[#4a4949] w-max text-xs">{item?.ratingName}</span>
                        ))}
                      </td>
                    </>
                  ))}

                  <td className="py-2">
                    <span className="text-[#4a4949] w-max text-xs">{item?.designation?.name}</span>
                  </td>
                  <td className="py-2">
                    <span className="text-[#4a4949] w-max text-xs">{item?.designation?.department?.name}</span>
                  </td>
                  <td className="p-2 flex justify-end">
                    <div className="flex justify-end gap-4 pr-5">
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
