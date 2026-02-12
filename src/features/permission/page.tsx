import DebouncedSearchInput from '@/components/common/debounced-input';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Paths } from '@/constants';
import { useRouteNavigator } from '@/hooks';
import { search, update } from '@/http/generic-api';
import { useDialogStore, usePermissionsStore } from '@/stores';
import { IRolePermission } from '@/types/permissions';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import DeletePermission from './components/delete-permission';
import AddRoles from './components/add-edit-roles';

const Roles = () => {
  const { onDialogChange, dialogs, data } = useDialogStore();
  const { goToRoute } = useRouteNavigator();
  const [loading, setLoading] = useState<boolean>(false);
  const [isAdminView, setIsAdminView] = useState<string[] | null>(null);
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

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<IRolePermission>('roles', {
        pageNo,
        pageSize,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
        const roleIds = response.items.filter((item) => item.viewAsAdmin).map((item) => item.id);
        setIsAdminView(roleIds);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };
  const handleTogglePermissions = async (roleId: string, value: boolean) => {
    try {
      await update<{ viewAsAdmin: boolean }, IRolePermission>('roles', roleId, { viewAsAdmin: value });
      fetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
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
        <HeaderPageTitle>Roles</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Roles | Bteam" description="Roles page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={(value) => handleFilterChange('search', value)}
            value={filters?.search}
            placeholder="Search..."
          />
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-1 lg:col-span-2 xl:col-span-3 items-center ">
            {/* <Button variant="primary" className="w-max" onClick={() => goToRoute(Paths.PERMISSION_ADD)}>
              + Add Role
            </Button> */}
            <Button variant="primary" className="w-max" onClick={() => onDialogChange('add-role', true)}>
              + Add Role
            </Button>
          </div>
        </div>

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', loading && 'w-full', items?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                <TableHeader className="pl-8 min-w-40">Role</TableHeader>
                <TableHeader className="min-w-20">Description</TableHeader>
                <TableHeader className="min-w-32 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableData colSpan={3}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                items?.map((item) => {
                  return (
                    <TableRow key={item.id} className="hover:bg-[#F2F2F2] group">
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize">{item?.name}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{item?.description}</TableData>

                      <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                        <div className="flex gap-2 pr-5 justify-end items-center">
                          <div className="flex gap-4 items-center">
                            <Typography variant="table">View As Admin</Typography>
                            <Switch
                              checked={isAdminView?.includes(item.id)}
                              onCheckedChange={() => {
                                if (isAdminView?.includes(item.id)) {
                                  setIsAdminView(isAdminView.filter((id) => id !== item.id));
                                  handleTogglePermissions(item.id, false);
                                } else {
                                  setIsAdminView([...(isAdminView || []), item.id]);
                                  handleTogglePermissions(item.id, true);
                                }
                              }}
                            />
                          </div>
                          <Button onClick={() => goToRoute('/permission/' + item.id)} size={'sm'}>
                            Edit Role
                          </Button>
                          <Button
                            size={'sm'}
                            variant={'outline'}
                            onClick={() => onDialogChange('add-role', true, item)}
                            className="border-primary"
                          >
                            <Edit size={16} />
                          </Button>
                          {!item?.isDefault && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              className="border-red-500 text-red-500"
                              onClick={() => onDialogChange('delete-work-shift', true, { id: item?.id })}
                            >
                              <Trash size={16} />
                            </Button>
                          )}
                        </div>
                      </TableData>
                    </TableRow>
                  );
                })
              )}

              {items.length === 0 && !loading && (
                <TableRow>
                  <TableData colSpan={3}>
                    <EntitiesNotFound name="Roles" />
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
      {dialogs['delete-work-shift'] && <DeletePermission refetch={fetch} dialogKey="delete-work-shift" />}
      {dialogs['add-role'] && <AddRoles dialogKey="add-role" fetchAgain={fetch} roleId={data?.id} />}
    </Fragment>
  );
};
export default Roles;
