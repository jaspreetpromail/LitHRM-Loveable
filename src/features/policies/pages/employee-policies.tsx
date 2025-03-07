import FilterSelect from "@/components/common/filter-select";
import { POLICIES } from "@/constants/select-options";
import Header, { HeaderPageTitle } from "@/features/shared/header";
import { useDialogStore, usePoliciesStore, useSidebarStore } from "@/stores";
import { Fragment } from "react/jsx-runtime";
import PoliciesTabs from "../policies-tabs";

const EmployeePolicies = () => {
  const { setFilters } = usePoliciesStore();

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
        </div>
        <div className="ml-4">
          <PoliciesTabs />
        </div>
      </div>


    </Fragment>
    )
  };
  
  export default EmployeePolicies;