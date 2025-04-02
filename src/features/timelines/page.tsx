import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import { Button } from '@/components/ui/button';
import { DESIGNATION } from '@/constants/select-options';
import { useDialogStore, useLoadingStore, useSidebarStore, useTimelinesStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import SelectProject from './components/select-project';
import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';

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
  } = useTimelinesStore();
  const { expanded } = useSidebarStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { onDialogChange } = useDialogStore();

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

  const selectProject = () => {
    onDialogChange('selectProject', true);
  };

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Timelines</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Timelines | Bteam" description="Timelines page for Bteam" name="Bteam" type="webapp" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <FilterSelect className="w-full" placeholder="Filter" options={DESIGNATION} onChange={onSelectChange} />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          <Button variant="primary" className="w-max" onClick={selectProject}>
            + Create Timelines
          </Button>
        </div>
      </div>

      {!isLoading ? (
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
                  <th className="pl-6 font-thin">Project</th>
                  <th className="pl-3 font-thin">Description</th>
                  <th className="pl-1 font-thin">Completion Date</th>
                  <th className="pl-1 font-thin">Status</th>
                  <th className="p-2 text-end"></th>
                </tr>
              </thead>
              <tbody>
                {userData.map((user) => (
                  <tr key={user.id} className="hover:bg-[#F2F2F2]">
                    <td className="pl-6">
                      <div className="font-bold w-max text-xs">{user.project}</div>
                    </td>

                    <td className="break-words w-1/3">
                      <span className="text-[#4a4949] text-xs">{user.description}</span>
                    </td>

                    <td className="flex items-center gap-2 p-4 w-max">
                      <img className="w-4 h-4" src="/images/sidebar-inactive/Calendar.svg" />
                      <div>
                        <span className="text-[#4a4949] text-xs">{user.date}</span>
                      </div>
                    </td>

                    <td className="w-max">
                      <h3 className="text-[#4a4949] text-xs">{user.status}</h3>
                    </td>

                    <td className="p-2 text-end">
                      <div className="flex gap-4">
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-orange-400"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-red-500 text-red-500"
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
          <Pagination
            pageNo={pageNo}
            pageSize={pageSize}
            totalRecords={totalRecords}
            isNextDisabled={isNextDisabled}
            isPrevDisabled={isPrevDisabled}
            setPageNumber={setPageNumber}
            setPageSize={setPageSize}
          />
        </Fragment>
      ) : (
        <Loader />
      )}
      <SelectProject dialogKey="selectProject" />
    </Fragment>
  );
};
export default Timelines;
