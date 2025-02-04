import { Fragment } from 'react/jsx-runtime';
import Header, { HeaderPageTitle } from '../shared/header';
import cn from '@/utils/cn';
import { useDialogStore, usePoliciesStore, useSidebarStore } from '@/stores';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import PoliciesTabs from './policies-tabs';
import NewPolicy from './components/new-policy';
import FilterSelect from '@/components/common/filter-select';
import { POLICIES } from '@/constants/select-options';

const Policies: React.FC = () => {
  const { expanded } = useSidebarStore();
  const {onDialogChange}= useDialogStore();
 
const newPolicy = ()=>{
  onDialogChange("newPolicy",true) 
}

const{
setFilters,
} = usePoliciesStore();

const onSelectChange = (value: string) => {
  if (value === 'All') {
    setFilters({});
    return;
  }
  setFilters({ search: value });
};

  return ( 
    <Fragment>
      <Header>
        <HeaderPageTitle>Policies</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <div className="flex justify-between place-items-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 ">
        <FilterSelect className="w-[25%]" placeholder="Filter" options={POLICIES} onChange={onSelectChange} />
          <Button variant="primary" className="w-max" onClick={newPolicy}>
            + New Policy
          </Button>
        </div>
        <div className='ml-4'>
        <PoliciesTabs />
        </div>
      </div>

      {/* <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-289px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-233px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="max-w-m">
          </div>
        </div>
      </Fragment> */}
      <NewPolicy dialogKey='newPolicy'/>
    </Fragment>
  );
};

export default Policies;
