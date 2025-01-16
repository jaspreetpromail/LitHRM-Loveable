import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { useEmployeeStore, useSidebarStore } from '@/stores';
import { DESIGNATION } from '@/constants/select-options';
import { Button } from '@/components/ui/button';
import cn from '@/utils/cn';

const Timelines = () => {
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
    setFilters,
  } = useEmployeeStore();
  const { expanded } = useSidebarStore();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  const onSelectChange = (value: string) => {
    if (value === 'All') {
      setFilters({});
      return;
    }
    setFilters({ search: value });
  };

  const userData = [
    {
      id: 1,
      project: 'Politic Me',
      description: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
      date: '11-02-2020',
      status: 'AtRisk - UI/UX',
    },
    {
      id: 2,
      project: 'Bumblee Bee',
      description: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
      date: '11-02-2020',
      status: 'OnTrack - Android',
    },
    {
      id: 3,
      project: 'Politic Me',
      description: 'Bumblebee Global Visa & Passport Services will help travelers who need renew passports.',
      date: '11-02-2020',
      status: 'TobeStarted - UI/UX',
    },
  ];

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Leaves</HeaderPageTitle>
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect className="w-full" placeholder="Filter" options={DESIGNATION} onChange={onSelectChange} />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max">
            + Create Timelines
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
            <tr className="h-12 border-b">
              <th className='pl-6 font-thin'>Project</th>
              <th className='pl-2 font-thin'>Description</th>
              <th className='pl-2 font-thin'>Completion Date</th>
              <th className='pl-2 font-thin'>Status</th>
              <th className='pl-2 font-thin'></th>
            </tr>
          </thead>
          <tbody>
            {userData.map((user) => (
              <tr key={user.id} className="hover:bg-[#F2F2F2]">
                <td className="p-2 px-">
                  <div className="font-bold text-[#131313] text-sm">{user.project}</div>
                </td>

                <td>
                  <span className="text-[#131313] text-sm">{user.description}</span>
                </td>

                <td className="flex">
                  <div>
                    <span className="material-symbols-outlined text-[#676B70] pt-2">calendar_month</span>
                  </div>
                  <div className="pt-2">
                    <span className="text-[#131313] text-sm">{user.date}</span>
                  </div>
                </td>

                <td>
                  <h3 className={`text-[#1C1D1E] text-xs status-dot status-${user.status}`}>{user.status}</h3>
                </td>

                <td className="flex">
                  <span className="material-symbols-outlined text-[#7E7E7E] h-2 w-2 mr-5">edit_square</span>
                  <button>
                    <span className="material-symbols-outlined text-[#7E7E7E] h-5 w-3">delete</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fragment>
  );
};
export default Timelines;
