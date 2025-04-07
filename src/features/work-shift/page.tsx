import DebouncedSearchInput from '@/components/common/debounced-input';
import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useDialogStore, useSidebarStore, useWorkShiftStore } from '@/stores';
import { IWorkShift, IWorkShiftDays } from '@/types/work-shift';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditWorkShift from './components/add-edit-workShift';
import DeleteWorkShift from './components/delete-work-shift';
import { Typography } from '@/components/common/typography';

const WorkShift = () => {
  const { onDialogChange } = useDialogStore();
  const { expanded } = useSidebarStore();
  const [loadingDepartments, setLoadingDepartments] = useState<boolean>(false);

  const {
    entities,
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
  } = useWorkShiftStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const fetch = async () => {
    try {
      setLoadingDepartments(true);
      const response = await search<IWorkShift>('workWeekAndShifts', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoadingDepartments(false);
    }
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
        <HeaderPageTitle>Work Shift</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Work Shift | Bteam" description="Work Shift page for Bteam" name="Bteam" type="webapp" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-work-shift', true)}>
            + Add Work Shift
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
                <th className="pl-5 p-2 font-thin">Department</th>
                <th className="p-2 font-thin">Start Time</th>
                <th className="p-2 font-thin">End Time</th>
                <th className="p-2 font-thin">Mon</th>
                <th className="p-2 font-thin">Tues</th>
                <th className="p-2 font-thin">Wed</th>
                <th className="p-2 font-thin">Thus</th>
                <th className="p-2 font-thin">Fri</th>
                <th className="p-2 font-thin">Sat</th>
                <th className="p-2 font-thin">Sun</th>
                <th className="text-end font-thin pr-5 p-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {entities?.map((item: IWorkShift) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2]">
                  <td className='pl-5 p-2'>
                    <Typography variant="table"> {item.isDefault ? 'All' : item.department?.name}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.startTime}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.endTime}</Typography>
                  </td>
                  {/* <td className="grid grid-cols-3 w-full gap-1">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
                      <div key={day} className="text-[#4a4949] text-xs">
                        {day.charAt(0).toUpperCase() + day.slice(1)}: {item[day as keyof IWorkShiftDays]}
                      </div>
                    ))}
                  </td> */}
                  <td className='p-2'>
                  <Typography variant="table">{item.monday}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.tuesday}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.wednesday}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.thursday}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.friday}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.saturday}</Typography>
                  </td>
                  <td className='p-2'>
                    <Typography variant="table">{item.sunday}</Typography>
                  </td>
                  <td className="pr-5 p-2 text-end">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-orange-400"
                        onClick={() => onDialogChange('add-edit-work-shift', true, item)}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-500 text-red-500"
                        onClick={() => onDialogChange('delete-work-shift', true, { id: item?.id })}
                      >
                        <Trash size={16} />
                      </Button>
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
      <AddEditWorkShift fetchAgain={fetch} dialogKey="add-edit-work-shift" />
      <DeleteWorkShift fetchAgain={fetch} dialogKey="delete-work-shift" />
    </Fragment>
  );
};

export default WorkShift;
