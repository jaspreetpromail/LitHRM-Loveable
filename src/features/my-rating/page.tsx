import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import MonthPicker from '@/components/common/month-picker';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import YearPickerCustom from '@/components/common/year-picker-custom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import Pagination from '@/features/shared/pagination';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useDialogStore, useMyRatingStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRMyRating } from '@/types/my-rating';
import cn from '@/utils/cn';
import { Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddEmployeeRating from './components/add-employee-rating';
import DeleteRating from './components/delete-rating';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

const AdminMyRating = () => {
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();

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

  const multiSelect = useMultiSelect(items);
  const [isLoading, setLoading] = useState<boolean>(false);

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No rating selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('assignedRatings', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('assignedRatings/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected rating deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete rating');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // const deleteSelectedItems = () => {
  //   if (!multiSelect.selectedCount) {
  //     toast.error('No Rating selected');
  //     return;
  //   }
  //   const Ids = multiSelect.getSelectedData().map((item) => item.id);

  //   multiSelect.clearSelection();
  // };

  const onSelectChange = (value?: string) => {
    handleFilterChange('month', value);
  };

  const onYearChange = (value?: number) => {
    handleFilterChange('year', value);
  };

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const addEmployeeRating = () => {
    onDialogChange('addEmployeeRating', true);
  };

  const employeeRating = () => {
    onDialogChange('employeeRating', true);
  };

  const fetch = async () => {
    try {
      if (!hasPermission('assignedRatings', 'search')) {
        return;
      }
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

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  const hasAnyActionPermission = hasPermission('assignedRatings', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Ratings</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Rating | Bteam" description="Rating page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          {/* Search + Month/Year - span 2 columns */}
          <div className="flex justify-between items-center gap-4 col-span-1 md:col-span-2 lg:col-span-2 xl:col-span-2 flex-col md:flex-row">
            <DebouncedSearchInput
              className="w-full md:max-w-96"
              onSearch={(value) => handleFilterChange('search', value)}
              value={filters?.search}
              placeholder="Search..."
            />
            <div className="flex gap-4 w-full flex-col sm:flex-row">
              <MonthPicker
                className="lg:w-max w-full"
                full
                resetFields={() => onSelectChange('')}
                onSelect={(data) => onSelectChange(data)}
              />
              <YearPickerCustom
                className="lg:w-max w-full justify-between"
                resetTrigger={() => onYearChange(undefined)}
                callback={(data) => onYearChange(data)}
              />
            </div>
          </div>

          {/* Button in last column aligned right */}
          <div className="flex justify-end items-center col-span-1 md:col-span-2 lg:col-span-1 ">
            {hasPermission('assignedRatings', 'create') && (
              <Button variant="primary" className="w-max" onClick={addEmployeeRating}>
                + Rate Employee
              </Button>
            )}
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && hasPermission('assignedRatings', 'bulkDelete') && (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Rating ({multiSelect.selectedCount})
          </Button>
        </div>
      )}
      {!requestLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-330px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  {hasPermission('assignedRatings', 'bulkDelete') && (
                    <th className="pl-5 font-thin">
                      <MultiSelectCheckbox
                        checked={multiSelect.isAllSelected}
                        onCheckedChange={multiSelect.toggleAll}
                      />
                    </th>
                  )}
                  <th className="pl-6 font-thin">Employee</th>
                  <th className="px-2 font-thin">Designation</th>
                  <th className="px-2 font-thin">Current Rating</th>
                  <th className="px-2 font-thin">Comments</th>
                  {hasAnyActionPermission && <th className="pr-10 text-end font-thin">Action</th>}
                </tr>
              </thead>
              <tbody>
                {items?.map((item) => (
                  <tr
                    onClick={() => onDialogChange('e-rating-details', true, item.id)}
                    key={item.id}
                    className="hover:bg-[#F2F2F2]"
                  >
                    {hasPermission('assignedRatings', 'bulkDelete') && (
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                    )}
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
                      <div className="flex gap-3">
                        <img src="/images/ic_star.svg" alt="star" className="pt-2" />
                        <Typography variant="small" className="font-semibold pt-3">
                          {item?.averageRating ? item.averageRating.toFixed(1) : 'N/A'}
                        </Typography>
                      </div>
                      <Typography variant="table">
                        {item.month}, {item.year}
                      </Typography>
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

                    {hasAnyActionPermission && (
                      <td className="pr-8 p-2 flex justify-end items-end">
                        {hasPermission('assignedRatings', 'delete') && (
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            className="border-red-500 text-red-500"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteRating(item?.id);
                            }}
                          >
                            <Trash size={16} />
                          </Button>
                        )}
                      </td>
                    )}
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
      {dialogs['addEmployeeRating'] && <AddEmployeeRating dialogKey="addEmployeeRating" refetch={fetch} />}
      {dialogs['deleteRating'] && <DeleteRating refetch={fetch} dialogKey="deleteRating" />}
      {/*dialogs['e-rating-details'] && <EmployeeMyRating dialogKey="e-rating-details" /> */}
    </Fragment>
  );
};

export default AdminMyRating;

// import { useAuthStore } from '@/stores';
// import AdminMyRating from './pages/admin-my-rating';
// import EmployeeMyRating from './pages/employee-my-rating';

// const MyRatingPage = () => {
//   const user = useAuthStore((store) => store.user);

//   const renderPages = () => {
//     switch (user?.role?.code) {
//       case 'ORGANIZATION':
//         return <AdminMyRating />;
//       case 'EMPLOYEE':
//         return <EmployeeMyRating />;
//       default:
//         return <div>Unauthorized Access</div>;
//     }
//   };

//   return <>{renderPages()}</>;
// };

// export default MyRatingPage;
