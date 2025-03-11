import FilterSelect from '@/components/common/filter-select';
import { Button } from '@/components/ui/button';
import { POLICIES } from '@/constants/select-options';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { search } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore, usePoliciesStore, useSidebarStore } from '@/stores';
import { ICategories } from '@/types/employee';
import cn from '@/utils/cn';
import { useEffect } from 'react';
import { Fragment } from 'react/jsx-runtime';
import AddCategory from '../components/add-category';
import NewPolicy from '../components/new-policy';
import PoliciesTabs from '../components/policies-tabs';

const AdminPolicies: React.FC = () => {
  const { expanded } = useSidebarStore();
  const { onDialogChange } = useDialogStore();
  const { setFilters } = usePoliciesStore();
  const { entities, pageNo, pageSize, filters, setEntities } = usePoliciesCategoryStore();

  // const onSelectChange = (value: string) => {
  //   if (value === 'All') {
  //     setFilters({});
  //     return;
  //   }
  //   setFilters({ search: value });
  // };

  const fetch = async () => {
    const response = await search<ICategories>('policyCategories', { pageNo, pageSize, query: { ...filters } });
    if (response) {
      setEntities(response);
    }
  };

  const fetchAgain = () => {
    fetch();
  };

  const addCategory = () => {
    onDialogChange('addCategory', true);
    fetch()
  };

  const newPolicy = () => {
    onDialogChange('newPolicy', true);
    fetch();
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Policies</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <div className="flex justify-between place-items-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 ">
          <div></div>
          {/* <FilterSelect className="w-[25%]" placeholder="Filter" options={POLICIES} onChange={onSelectChange} /> */}
          <div className="items-end flex gap-4 mr-6">
            <Button variant="primary" className="w-max" onClick={addCategory}>
              + Category
            </Button>
            <Button variant="primary" className="w-max" onClick={newPolicy}>
              + New Policy
            </Button>
          </div>
        </div>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-370px)]' : 'w-[calc(100dvw-200px)]',
          )}
        >
          <PoliciesTabs refetch={fetch} />
        </div>
      </div>

      <NewPolicy fetchAgain={fetchAgain} dialogKey="newPolicy" />
      <AddCategory refetch={fetchAgain} dialogKey="addCategory" />
    </Fragment>
  );
};

export default AdminPolicies;
