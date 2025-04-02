import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { useDepartmentsStore, useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import DeleteWorkShift from './components/delete-work-shift';
import AddEditWorkShift from './components/add-edit-workShift';
import SEO from '@/components/common/seo';

const WorkShift = () => {
  const { onDialogChange } = useDialogStore();
  const { expanded } = useSidebarStore();
  const [loadingDepartments, setLoadingDepartments] = useState<boolean>(false);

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
  } = useDepartmentsStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  // const fetch = async () => {
  //   try {
  //     setLoadingDepartments(true);
  //     const response = await search<IDepartment>('departments', {
  //       pageNo,
  //       pageSize,
  //       query: { ...filters },
  //     });
  //     if (response) {
  //       setEntities(response);
  //     }
  //   } catch (error) {
  //     console.error('Error', error);
  //   } finally {
  //     setLoadingDepartments(false);
  //   }
  // };

  // useEffect(() => {
  //   fetch();
  // }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  const workShift = [
    {
      id: 1,
      department: 'Engineering',
      shifts: {
        Monday: 'Full Day',
        Tuesday: 'Full Day',
        Wednesday: 'Half Day',
        Thursday: 'Full Day',
        Friday: 'No Working',
      },
    },
    {
      id: 2,
      department: 'HR',
      shifts: {
        Monday: 'Half Day',
        Tuesday: 'Full Day',
        Wednesday: 'Full Day',
        Thursday: 'Full Day',
        Friday: 'Full Day',
      },
    },
    {
      id: 3,
      department: 'Finance',
      shifts: {
        Monday: 'No Working',
        Tuesday: 'Full Day',
        Wednesday: 'Full Day',
        Thursday: 'Full Day',
        Friday: 'Half Day',
      },
    },
  ];
  
  const fetchAgain = () => {
    fetchAgain();
  };

  const deleteWorkShift = (id: string) => {
    onDialogChange('delete-work-shift', true, id);
  };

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
                <th className="pl-10 font-thin">Department Name</th>
                <th className="font-thin">Work Shift</th>
                <th className="text-end font-thin pr-10">Action</th>
              </tr>
            </thead>
            <tbody>
              {workShift.map((item) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2]">
                  <td>
                    <span className="pl-10 text-[#4a4949] text-xs">{item.department}</span>
                  </td>
                  <td className="break-words w-1/2">
                    <span className="text-[#4a4949] text-xs">
                      {Object.entries(item.shifts)
                        .map(([day, shift]) => `${day}: ${shift}`)
                        .join(', ')}
                    </span>
                  </td>
                  <td className="pr-8 p-2 text-end">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-orange-400"
                        onClick={() => onDialogChange('add-edit-work-shift', true, { id: item.id })}
                      >
                        <Edit size={16} />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-500 text-red-500"
                        onClick={() => deleteWorkShift(item.id.toString())}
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
      <AddEditWorkShift fetchAgain={fetchAgain} dialogKey='add-edit-work-shift'/>
      <DeleteWorkShift fetchAgain={fetchAgain} dialogKey="delete-work-shift" />
    </Fragment>
  );
};

export default WorkShift;
