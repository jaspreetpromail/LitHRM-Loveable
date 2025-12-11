import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useDialogStore, usePlansStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import AddEditPlan from './components/add-edit-plan';
import DeletePlan from './components/delete-plan';
import { Table, TableBody, TableHead, TableHeader, TableRow, TableData } from '@/components/common/table';
import Container from '../layouts/container';
import { IOrganizationPlan } from '@/types/plans';
import toast from 'react-hot-toast';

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

        <div className="no-scrollbar h-full w-full overflow-auto rounded-b-xl">
          <Table className={cn('w-max hxl:w-full', loading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-[#A9ABAC] text-xs border-b h-12">
                <TableHeader className="min-w-32">Plan</TableHeader>
                <TableHeader className="min-w-20">GST %</TableHeader>
                <TableHeader className="min-w-32">Monthly Base</TableHeader>
                <TableHeader className="min-w-32">Platform Fee</TableHeader>
                <TableHeader className="min-w-32">Before GST</TableHeader>
                <TableHeader className="min-w-32">GST Amount</TableHeader>
                <TableHeader className="min-w-32">Final Monthly</TableHeader>
                <TableHeader className="min-w-32">Yearly Base</TableHeader>
                <TableHeader className="min-w-32">Yearly Discount</TableHeader>
                <TableHeader className="min-w-32">After Discount</TableHeader>
                <TableHeader className="min-w-32">Platform Fee</TableHeader>
                <TableHeader className="min-w-32">Before GST</TableHeader>
                <TableHeader className="min-w-32">GST Amount</TableHeader>
                <TableHeader className="min-w-32">Final Yearly</TableHeader>
                <TableHeader className="min-w-32">Features</TableHeader>
                <TableHeader className="min-w-32">Actions</TableHeader>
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
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2]">
                      <TableData className="text-[#4A4949] text-xs capitalize">{item?.name}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.gstPercent}%</TableData>

                      {/* Monthly */}
                      <TableData className="text-[#4A4949] text-xs">₹{monthly?.basePrice}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{monthly?.platformFee}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{monthly?.beforeGST ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{monthly?.gstAmount ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{monthly?.finalPrice ?? '-'}</TableData>

                      {/* Yearly */}
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.basePrice ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.discountAmount ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.priceAfterDiscount ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.platformFee}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.beforeGST ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.gstAmount ?? '-'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">₹{yearly?.finalPrice ?? '-'}</TableData>

                      {/* Features */}
                      <TableData className="text-[#4A4949] text-xs capitalize">
                        {item?.features?.length ? item.features.join(', ') : '-'}
                      </TableData>

                      {/* Actions */}
                      <TableData className="pr-8 p-2">
                        <div className="flex gap-2 justify-end">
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
                  <TableData colSpan={15}>
                    <EntitiesNotFound name="Plans" />
                  </TableData>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Container>

      {/* <table className=" text-left">
          <thead className="text-[#A9ABAC] text-xs">
            <tr className="h-12 border-b">
              <th className="font-thin w-20">Plan</th>
              <th className="font-thin w-44">Monthly Price</th>
              <th className="font-thin w-44">Platform Fee</th>
              <th className="font-thin w-20">GST %</th>

              
              <th className="font-thin w-44">Before GST</th>
              <th className="font-thin w-44">GST Amount</th>
              <th className="font-thin w-44">Final Monthly</th>

               
              <th className="font-thin w-44">Yearly Base</th>
              <th className="font-thin w-44">Yearly Discount</th>
              <th className="font-thin w-44">After Discount</th>
              <th className="font-thin w-44">Yearly Before GST</th>
              <th className="font-thin w-44">Yearly GST</th>
              <th className="font-thin w-44">Final Yearly</th>

              <th className="font-thin">Features</th>
              <th className="font-thin text-end pr-10">Actions</th>
            </tr>
          </thead>

          <tbody className="w-max">
            {loading ? (
              <tr>
                <td colSpan={15}>
                  <div className="h-96 flex justify-center items-center">
                    <Loader />
                  </div>
                </td>
              </tr>
            ) : (
              items?.map((item) => (
                <tr key={item.id} className="hover:bg-[#F2F2F2] ">
                  <td>
                    <span className="text-[#4A4949] w-max text-xs capitalize">{item?.name}</span>
                  </td>

                
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.monthlyPrice}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.platformFee}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">{item?.gstPercent}%</span>
                  </td>

                 
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.beforeGST ?? '-'}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.gstAmount ?? '-'}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.finalMonthlyPrice ?? '-'}</span>
                  </td>

                  
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.yearlyBasePrice ?? '-'}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">
                      ₹{item?.pricingBreakdown?.yearlyDiscountAmount ?? '-'}
                    </span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">
                      ₹{item?.pricingBreakdown?.yearlyBasePriceAfterDiscount ?? '-'}
                    </span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.yearlyBeforeGST ?? '-'}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.yearlyGST ?? '-'}</span>
                  </td>
                  <td>
                    <span className="text-[#4A4949] text-xs">₹{item?.pricingBreakdown?.finalYearlyPrice ?? '-'}</span>
                  </td>

                 
                  <td className="w-60">
                    <span className="text-[#4A4949] text-xs capitalize">
                      {item?.features?.length ? item.features.join(', ') : '-'}
                    </span>
                  </td>

                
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
                <td align="center" colSpan={15}>
                  <EntitiesNotFound name="Plans" />
                </td>
              </tr>
            )}
          </tbody>
        </table> */}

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
