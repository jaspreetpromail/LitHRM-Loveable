import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { RATING } from '@/constants/select-options';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import { search } from '@/http/generic-api';
import { useDialogStore, useMyRatingStore, useSidebarStore } from '@/stores';
import { IRMyRating } from '@/types/my-rating';
import cn from '@/utils/cn';
import { Fragment, useEffect, useState } from 'react';
import AddEmployeeRating from '../components/add-employee-rating';
import DeleteRating from '../components/delete-rating';
import EmployeeRating from '../components/rating-detail';

const AdminMyRating = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();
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
  } = useMyRatingStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
      return;
    }
    setFilters({ ratingValue: value });
  };

  // const designationColor = (designation: string) => {
  //   switch (designation) {
  //     case 'Web Development':
  //       return 'text-[#13BE54]';
  //     case 'Backend':
  //       return 'text-red-500';
  //     case 'Android':
  //       return 'text-blue-500';

  //     default:
  //       return 'text-black';
  //   }
  // };

  const addEmployeeRating = () => {
    onDialogChange('addEmployeeRating', true);
  };

  const employeeRating = () => {
    onDialogChange('employeeRating', true);
  };

  const fetch = async () => {
    try {
      setRequestLoading(true);
      const response = await search<IRMyRating>('assignedRatings', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('error', error);
    } finally {
      setRequestLoading(false);
    }
  };

  const deleteRating = (id: any) => {
    onDialogChange('deleteRating', true, id);
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Ratings</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />

        <FilterSelect className="w-full" placeholder="Filter" options={RATING} onChange={onSelectChange} />
        <div className="gap-3 flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max">
            + Log
          </Button>
          <Button variant="primary" className="w-max" onClick={addEmployeeRating}>
            + Rate Employee
          </Button>
        </div>
      </div>

      {!requestLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Employee</th>
                  <th className="px-2 font-thin">Designation</th>
                  <th className="px-2 font-thin">Current Rating</th>
                  <th className="px-2 font-thin">Comments</th>
                  <th className="px-2 text-end font-thin pr-5">Action</th>
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr
                    onClick={() => onDialogChange('e-rating-details', true, item.id)}
                    key={item.id}
                    className="hover:bg-[#F2F2F2]"
                  >
                    <td className="pl-6 p-2">
                      <div className="flex gap-3 items-center">
                        <Avatar className="border border-primary">
                          <AvatarImage className="object-cover object-top" src={item?.ratingTo?.imgUrl} />
                          <AvatarFallback>
                            <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col w-max">
                          <Typography variant="small" className="font-bold">
                            {item?.ratingTo?.employeeId || 'N/A'}
                          </Typography>
                          <Typography variant="table">{item?.ratingTo?.fullName || 'N/A'}</Typography>
                        </div>
                      </div>
                    </td>

                    <td className="p-2 w-max">
                      <Typography variant="table" className="w-max">
                        {item?.designation?.name || 'N/a'}
                      </Typography>
                    </td>

                    <td className="flex flex-col gap-1 p-2">
                      <div className='flex gap-3'>
                      <img src="/images/ic_star.svg" alt="star" className="pt-2" />
                      <Typography variant="small" className="font-semibold pt-3">
                        {item?.averageRating ? item.averageRating.toFixed(1) : 'N/A'}
                      </Typography>
                      </div>
                      <Typography variant='table'>{item.month}, {item.year}</Typography>
                    </td>

                    <td className="text-[#131313] p-2">
                      <Typography variant="table">
                        {item?.comment
                          ? item.comment.length > 12
                            ? item.comment.slice(0, 12) + '...'
                            : item.comment
                          : 'N/A'}
                      </Typography>
                    </td>

                    <td className="pr-10 p-3 flex justify-end items-end">
                      <img
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRating(item?.id);
                        }}
                        className="h-3 w-3 cursor-pointer"
                        src="/images/trash.svg"
                        alt=""
                      />
                    </td>
                  </tr>
                ))}

                {items.length === 0 && (
                  <tr>
                    <td align="center" colSpan={4}>
                      <EntitiesNotFound name="Ratings" />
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
      {!requestLoading && (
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
      <AddEmployeeRating dialogKey="addEmployeeRating" refetch={fetch} />
      <DeleteRating refetch={fetch} dialogKey="deleteRating" />
      <EmployeeRating dialogKey="e-rating-details" />
    </Fragment>
  );
};

export default AdminMyRating;
