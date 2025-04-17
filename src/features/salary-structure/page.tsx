import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import SEO from '@/components/common/seo';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { Button } from '@/components/ui/button';
import { useDialogStore, useLoadingStore, useSalaryStructureStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Typography } from '@/components/common/typography';
import Loader from '@/components/common/loaders/loader';
import { Edit } from 'lucide-react';
import { Trash } from 'lucide-react';
import AddEditSalaryStructure from './components/add-edit-salary-structure';
import DeleteSalaryStructure from './components/delete-salary-structure';
import { search } from '@/http/generic-api';
import { ISalaryStructure } from '@/types/leaves';
import { useEffect, useState } from 'react';
import Pagination from '../shared/pagination';
import { useNavigate } from 'react-router-dom';
import { Paths } from '@/constants';
import SalaryStructureDetail from './components/salary-structure-detail';

const SalaryStructure = () => {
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
  } = useSalaryStructureStore();
  const { requestLoading: isLoading } = useLoadingStore();
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const navigate = useNavigate();

  const onSearch = (value: string) => {
    setFilters({ search: value });
  };

  // const userData = [
  //   {
  //     id: '1',
  //     employeeId: '6600311',
  //     fullName: 'Johnson Swiss',
  //     paymentCycle: 'Monthly',
  //   },
  //   {
  //     id: '2',
  //     employeeId: '6600312',
  //     fullName: 'Lavern Simonis',
  //     paymentCycle: 'Yearly',
  //   },
  //   {
  //     id: '3',
  //     employeeId: '6600313',
  //     fullName: 'Laury Waters',
  //     paymentCycle: 'Monthly',
  //   },
  // ];

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<ISalaryStructure>('salaryStructureTypes', {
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
      setLoading(false);
    }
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
        <HeaderPageTitle>Salary Structure</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Salary Structure | Bteam" description="Salary page for Bteam" name="Bteam" type="webapp" />
      <div className="flex flex-col md:flex-row justify-between justify-items-center gap-2 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput
          className="w-full md:w-[70%] lg:w-[35%]"
          onSearch={onSearch}
          value={filters?.search}
          placeholder="Search..."
        />
        <div className="flex justify-end w-full items-end">
          <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-salary-structure', true)}>
            + Add
          </Button>
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-210px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-5 font-thin">Name</th>
                  <th className="pl-2 font-thin">Payment Cycle</th>
                  <th className="pr-6 font-thin text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => navigate(Paths.SALARY_STRUCTURE + '/' + item?.id)}
                    className="hover:bg-[#F2F2F2]"
                  >
                    <td className="p-2 pl-5">
                      <Typography variant="table">{item.name}</Typography>
                    </td>

                    <td className="p-2">
                      <Typography variant="table">{item.paymentCycle}</Typography>
                    </td>

                    <td className="pr-5 p-2 items-end">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDialogChange('add-edit-salary-structure', true, item);
                          }}
                          className="border-orange-400"
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-red-500 text-red-500"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDialogChange('delete-salary-structure', true, { id: item?.id });
                          }}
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
      ) : (
        <Loader />
      )}
      <Pagination
        pageNo={pageNo}
        pageSize={pageSize}
        totalRecords={totalRecords}
        isNextDisabled={isNextDisabled}
        isPrevDisabled={isPrevDisabled}
        setPageNumber={setPageNumber}
        setPageSize={setPageSize}
      />
      <AddEditSalaryStructure refetch={fetch} dialogKey="add-edit-salary-structure" />
      <DeleteSalaryStructure fetchAgain={fetchAgain} dialogKey="delete-salary-structure" />
    </Fragment>
  );
};
export default SalaryStructure;
