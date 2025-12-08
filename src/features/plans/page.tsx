import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useDialogStore, usePlansStore, useSidebarStore } from '@/stores';
import { Plans } from '@/types/employee';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import AddEditPlan from './components/add-edit-plan';
import { useRouteNavigator } from '@/hooks';
import DeletePlan from './components/delete-plan';
import Pagination from '../shared/pagination';
const plans = () => {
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
  } = usePlansStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();
  const { onDialogChange, dialogs } = useDialogStore();

  const onSearch = (value: string) => {
    if (value === 'All') {
      setFilters({});
    } else {
      setFilters({ name: value });
    }
  };

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<Plans>('plans', { pageNo, pageSize, query: { ...filters } });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetch();
  }, [filters]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Plans</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Plans | Bteam" description="Plans page for Bteam" name="Bteam" type="webapp" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
          <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-plan', true)}>
            + Add plan
          </Button>
        </div>
      </div>
      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg h-[calc(100dvh-240px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-190px)] lg:h-[calc(100dvh-182px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <table className="md:w-full w-max text-left">
            <thead className="text-[#A9ABAC] text-xs">
              <tr className="h-12 border-b">
                <th className="pl-10 font-thin">Plan</th>
                <th className="font-thin">Monthly Price</th>
                <th className="font-thin">Platform Fee</th>
                <th className="font-thin">Before GST</th>
                <th className="font-thin">GST %</th>
                <th className="font-thin">GST Amount</th>
                <th className="font-thin">Final Monthly</th>
                {/* <th className="font-thin">Yearly Base</th>
                <th className="font-thin">Yearly Discount</th>
                <th className="font-thin">Final Yearly</th> */}
                <th className="font-thin w-60">Features</th>
                <th className="font-thin text-end pr-10">Actions</th>
              </tr>
            </thead>

            <tbody className="w-max">
              {loading ? (
                <tr>
                  <td colSpan={8}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2] ">
                    <td className="pl-10">
                      <span className="text-[#4A4949] w-max text-xs capitalize">{item?.name}</span>
                    </td>

                    {/* Monthly price */}
                    <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.monthlyPrice}</span>
                    </td>

                    {/* Platform Fee */}
                    <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.platformFee}</span>
                    </td>

                    {/* Before GST */}
                    <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.beforeGST}</span>
                    </td>

                    {/* GST */}
                    <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.gstPercent}</span>
                    </td>

                    {/* GST Amount */}
                    <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.gstAmount}</span>
                    </td>

                    {/* Final Monthly Price */}
                    <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.finalMonthlyPrice}</span>
                    </td>

                    {/* Yearly Base */}
                    {/* <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.yearlyBasePrice}</span>
                    </td> */}

                    {/* Yearly Discount */}
                    {/* <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.yearlyDiscountAmount}</span>
                    </td> */}

                    {/* Final Yearly Price */}
                    {/* <td>
                      <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.finalYearlyPrice}</span>
                    </td> */}

                    {/* Features */}
                    <td className="w-60">
                      <span className="text-[#4A4949] text-xs capitalize">
                        {item?.features?.length ? item.features.join(', ') : '-'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="pr-8 p-2">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          onClick={() => onDialogChange('add-edit-plan', true, item)}
                          className="border-primary"
                        >
                          <Edit size={16} />
                        </Button>

                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-red-500 text-red-500"
                          onClick={() => onDialogChange('delete-plan', true, { id: item?.id })}
                        >
                          <Trash size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {items.length === 0 && (
                <tr>
                  <td align="center" colSpan={8}>
                    <EntitiesNotFound name="Plans" />
                  </td>
                </tr>
              )}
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
      {dialogs['add-edit-plan'] && <AddEditPlan fetchAgain={fetch} dialogKey="add-edit-plan" />}
      {dialogs['delete-plan'] && <DeletePlan refetch={fetch} dialogKey="delete-plan" />}
    </Fragment>
  );
};
export default plans;
