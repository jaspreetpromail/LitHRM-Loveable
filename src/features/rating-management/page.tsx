import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { useDesignationStore, useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';


const RatingManagement = () => {
  const { expanded } = useSidebarStore();
  const { entities: items, filters, setFilters } = useDesignationStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const ratings = [
    {
      id: 1,
      srNo: 1,
      factors: "Quality of Work",
      values: "Excellent",
      department: "Engineering",
      designation: "Software Engineer",
    },
    {
      id: 2,
      srNo: 2,
      factors: "Communication",
      values: "Good",
      department: "Marketing",
      designation: "Marketing Manager",
    },
    {
      id: 3,
      srNo: 3,
      factors: "Punctuality",
      values: "Average",
      department: "HR",
      designation: "HR Manager",
    },
    {
      id: 4,
      srNo: 4,
      factors: "Teamwork",
      values: "Excellent",
      department: "Sales",
      designation: "Sales Executive",
    },
    {
      id: 5,
      srNo: 5,
      factors: "Problem Solving",
      values: "Good",
      department: "Engineering",
      designation: "Tech Lead",
    },
  
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Projects</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div></div>
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max">
            + Add Project
          </Button>
        </div>
      </div>

      <div
        className={cn(
          'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
          expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
        )}
      >
        <table className="md:w-full w-max text-left">
          <thead className="text-[#a9abac] text-xs">
            <tr className="h-12 border-b w-max">
              <th className="pl-5 font-thin">Sr.No</th>
              <th className="font-thin">Factors</th>
              <th className="font-thin">Values</th>
              <th className="font-thin">Department Name</th>
              <th className="font-thin">Designation</th>
              <th className="text-right font-thin pr-7">Action</th>
            </tr>
          </thead>
          <tbody className="w-max">
            {ratings.map((rating) => (
              <tr key={rating.id} className="hover:bg-[#F2F2F2] ">
                <td className="p-2 pl-5">
                  <span className="text-[#4a4949] w-max text-xs">{rating.srNo}</span>
                </td>
                <td className="py-2">
                  <span className="text-[#4a4949] w-max text-xs">{rating?.factors}</span>
                </td>
                <td className="py-2">
                  <span className="text-[#4a4949] w-max text-xs">{rating?.values}</span>
                </td>
                <td className="py-2">
                  <span className="text-[#4a4949] w-max text-xs">{rating?.department}</span>
                </td>
                <td className="py-2">
                  <span className="text-[#4a4949] w-max text-xs">{rating?.designation}</span>
                </td>
                <td className="p-2">
                  <div className="flex justify-end gap-4 pr-5">
                    <img
                      className="h-3 w-3 cursor-pointer"
                      src="/images/edit.svg"
                      alt="edit-button"
                    />
                    <img className="h-3 w-3 cursor-pointer" src="/images/trash.svg" alt="" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fragment>
  );
};
export default RatingManagement;

