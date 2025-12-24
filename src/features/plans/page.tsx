import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useDialogStore, usePlansStore } from '@/stores';
import { IOrganizationPlan } from '@/types/plans';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditPlan from './components/add-edit-plan';
import DeletePlan from './components/delete-plan';

const plans = () => {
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
  } = usePlansStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { onDialogChange, dialogs } = useDialogStore();

  const onSearch = (value: string) => {
    if (value === 'All') { 
      setFilters({});
    } else {
      setFilters({ name: value });
    }
  };

  type CurrencyInfo = { currencySymbol?: string; currency?: string };

  const getCurrencySymbol = (plan: IOrganizationPlan) => {
    const currency = plan?.currency;
    if (!currency) return '₹';
    if (typeof currency === 'string') return currency.toUpperCase() === 'USD' ? '$' : '₹';
    const currencyInfo = currency as CurrencyInfo;
    if (currencyInfo.currencySymbol) return currencyInfo.currencySymbol;
    return currencyInfo.currency?.toUpperCase() === 'USD' ? '$' : '₹';
  };

  const formatCurrency = (plan: IOrganizationPlan, amount?: number | null) =>
    amount !== undefined && amount !== null ? `${getCurrencySymbol(plan)}${amount}` : '-';

  

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<IOrganizationPlan>('plans', { pageNo, pageSize, query: { ...filters } });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
      <Container pagination={true}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={onSearch}
            value={filters?.search}
            placeholder="Search..."
          />
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-edit-plan', true)}>
              + Add plan
            </Button>
          </div>
        </div>

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-max hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                <TableHeader className="pl-8 min-w-32">Plan</TableHeader>
                <TableHeader className="min-w-32">Currency</TableHeader>
                <TableHeader className="min-w-32">GST %</TableHeader>
                <TableHeader className="min-w-32">Monthly Base</TableHeader>
                {/* <TableHeader className="min-w-32">Platform Fee</TableHeader> */}
                <TableHeader className="min-w-32">Before GST</TableHeader>
                <TableHeader className="min-w-32">GST Amount</TableHeader>
                <TableHeader className="min-w-32">Final Monthly</TableHeader>
                <TableHeader className="min-w-32">Yearly Base</TableHeader>
                <TableHeader className="min-w-32">Yearly Discount</TableHeader>
                <TableHeader className="min-w-32">After Discount</TableHeader>
                {/* <TableHeader className="min-w-32">Platform Fee</TableHeader> */}
                <TableHeader className="min-w-32">Before GST</TableHeader>
                <TableHeader className="min-w-32">GST Amount</TableHeader>
                <TableHeader className="min-w-32">Final Yearly</TableHeader>
                <TableHeader className="min-w-32">Features</TableHeader>
                <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={15}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((item) => {
                  const monthly = item?.pricingBreakdown?.monthly;
                  const yearly = item?.pricingBreakdown?.yearly;
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize">{item?.name}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.currency}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.gstPercent}%</TableData>

                      {/* Monthly */}
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, monthly?.basePrice)}</TableData>
                      {/* <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, monthly?.platformFee)}</TableData> */}
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, monthly?.beforeGST)}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, monthly?.gstAmount)}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, monthly?.finalPrice)}</TableData>

                      {/* Yearly */}
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.basePrice)}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.discountAmount)}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.priceAfterDiscount)}</TableData>
                      {/* <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.platformFee)}</TableData> */}
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.beforeGST)}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.gstAmount)}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{formatCurrency(item, yearly?.finalPrice)}</TableData>

                      {/* Features */}
                      <TableData className="text-[#4A4949] text-xs capitalize">
                        {item?.features?.length ? item.features.join(', ') : '-'}
                      </TableData>

                      {/* Actions */}
                      <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                        <div className="flex gap-2 justify-end pr-4">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDialogChange('add-edit-plan', true, item)}
                            className="border-primary"
                          >
                            <Edit size={16} />
                          </Button>

                          <Button
                            size="sm"
                            variant="outline"
                            className="border-red-500 text-red-500"
                            onClick={() => onDialogChange('delete-plan', true, { id: item?.id })}
                          >
                            <Trash size={16} />
                          </Button>
                        </div>
                      </TableData>
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={17}>
                    <EntitiesNotFound name="Plans" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container>
          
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
