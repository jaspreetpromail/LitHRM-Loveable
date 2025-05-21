import DebouncedSearchInput from '@/components/common/debounced-input';
import { Button } from '@/components/ui/button';
import { search } from '@/http/generic-api';
import { useDialogStore, useFactorStore, usePermissionsStore, useSidebarStore } from '@/stores';
import { IRatingFactor } from '@/types/leaves';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';

import { Edit, Trash } from 'lucide-react';
import SEO from '@/components/common/seo';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { useRouteNavigator } from '@/hooks';
import { Paths } from '@/constants';

const RatingFactors = () => {
  const { onDialogChange } = useDialogStore();
  const { goToRoute } = useRouteNavigator();
  const { expanded } = useSidebarStore();
  const [loading, setLoading] = useState<boolean>(false);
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
  } = usePermissionsStore();

  const onSearch = (value: string) => {
    if (value === 'All') {
      setFilters({});
    } else {
      setFilters({ search: value });
    }
  };

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<IRatingFactor>('userPermissions', {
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

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => setFilters({});
  }, []);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Permissions</HeaderPageTitle>

        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Rating Factors | Bteam" description="Rating Factors page for Bteam" name="Bteam" type="webapp" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput className="w-full" onSearch={onSearch} value={filters?.search} placeholder="Search..." />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
          <Button variant="primary" className="w-max" onClick={() => goToRoute(Paths.PERMISSION_ADD)}>
            + Give Permissions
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
            <thead className="text-[#a9abac] text-xs">
              <tr className="h-12 border-b">
                <th className="pl-10 font-thin">Role</th>
                <th align="center" className="font-thin   pr-10">
                  Permissions
                </th>
                <th className="font-thin text-end pr-10"></th>
              </tr>
            </thead>
            <tbody className="w-max">
              {loading ? (
                <tr>
                  <td colSpan={2}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                items?.map((item) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2] ">
                    <td className="pl-10">
                      <span className="text-[#4a4949] w-max text-xs capitalize">{item?.role.name}</span>
                    </td>
                    {item.permissions.map((per: any) => (
                      <Fragment key={per.name}>
                        <td align="center" className="pl-10 ">
                          <div className="flex gap-3 flex-wrap">
                            <Typography variant="small" className="text-gray-700 capitalize">
                              {per.name}
                            </Typography>
                            <div className="flex flex-col gap-2">
                              {Object.entries(per.actions || {}).map(([key, value]) => (
                                <Typography key={key} variant="small" className="text-gray-700 capitalize">
                                  {key} : {value ? 'yes' : 'no'}
                                </Typography>
                              ))}
                            </div>
                          </div>
                        </td>
                      </Fragment>
                    ))}

                    <td className="pr-8 p-2">
                      <div className="flex gap-2 justify-end">
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          onClick={() => goToRoute('/permissions/' + item.id)}
                          className="border-primary"
                        >
                          <Edit size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {items.length === 0 && (
                <tr>
                  <td align="center" colSpan={4}>
                    <EntitiesNotFound name="Permissions" />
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
    </Fragment>
  );
};
export default RatingFactors;
