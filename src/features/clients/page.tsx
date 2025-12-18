import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Table, TableBody, TableData, TableHead, TableHeader, TableRow } from '@/components/common/table';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CLIENT_STATUS } from '@/constants/select-options';
import { useRouteNavigator } from '@/hooks';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useClientsStore, useDialogStore } from '@/stores';
import { AuthModel } from '@/types/auth';
import { IOrganization } from '@/types/organization';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import Container from '../layouts/container';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import Pagination from '../shared/pagination';
import ActiveClient from './components/active-client';
import AddEditClient from './components/add-edit-client';
import DeleteClient from './components/delete-client';
import InviteClient from './components/invite-client';
import ResetPassword from './components/reset-password';

interface IAccess {
  userId?: string;
}
const Clients = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const {
    entities,
    filters,
    setFilters,
    setEntities,
    pageNo,
    pageSize,
    totalRecords,
    setPageNumber,
    setPageSize,
    isNextDisabled,
    isPrevDisabled,
  } = useClientsStore();

  const { onDialogChange, dialogs } = useDialogStore();
  const { access_login } = useAuthStore();
  const { goToRoute } = useRouteNavigator();

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      setFilters({ ...filters, [key]: value });
    }
  };

  const changePassword = (id: string) => {
    onDialogChange('change-password', true, { id });
  };

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<IOrganization>('organizations', {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const handleAccessOrganization = async (id: string) => {
    try {
      setLoadingId(id);
      const response = await create<IAccess, AuthModel>('auths/access/employee', { userId: id });
      if (response) {
        access_login(response);
        toast.success('Switched organization');
        goToRoute('dashboard');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoadingId(null);
    }
  };

  useEffect(() => {
    fetch();
  }, [pageNo, pageSize]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Clients</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Clients | Bteam" description="Clients page for Bteam" name="Bteam" type="webapp" />
      <Container pagination={true}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
          <DebouncedSearchInput
            className="w-full"
            onSearch={(value) => handleFilterChange('search', value)}
            value={filters.employeeName}
            placeholder="Search..."
          />
          <FilterSelect
            title="Status"
            className="w-full"
            placeholder="Filter by status"
            options={CLIENT_STATUS}
            onChange={(value) => handleFilterChange('status', value)}
          />
          <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
            <Button variant="primary" className="w-max gap-2" onClick={() => onDialogChange('invite-client', true)}>
              Invite
            </Button>
          </div>
        </div>

        <div className="no-scrollbar h-full w-full overflow-x-auto overflow-y-hidden rounded-b-xl">
          <Table className={cn('w-full hxl:w-full', isLoading && 'w-full', entities?.length <= 0 && 'w-full')}>
            <TableHead>
              <TableRow className="text-xs border-b h-12">
                <TableHeader className="pl-8 min-w-40">Name</TableHeader>
                <TableHeader className="min-w-20">Company Name</TableHeader>
                <TableHeader className="min-w-32">Email</TableHeader>
                <TableHeader className="min-w-32">Plans</TableHeader>
                <TableHeader className="min-w-32">Status</TableHeader>
                <TableHeader className="min-w-32">Access</TableHeader>
                <TableHeader className="min-w-20 sticky right-0 text-end pr-8 bg-white">Actions</TableHeader>
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableData colSpan={7}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </TableData>
                </TableRow>
              ) : (
                entities?.map((client) => {
                  return (
                    <TableRow key={client.id} className="hover:bg-[#F2F2F2] group">
                      <TableData className="pl-8 text-[#4A4949] text-xs capitalize">{client?.fullName || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{client.companyName || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{client.email || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">{client.plan?.name || '--'}</TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <div
                          className={cn(
                            'capitalize w-max px-4 py-1 h-8 flex justify-center items-center rounded-2xl text-xs',
                            client.status === 'inactive' && 'bg-red-100 text-[#F35162]',
                            client.status === 'active' && 'bg-green-100 text-green-500',
                            client.status === 'pending' && 'bg-[#F1F2F2] text-[#52575D]',
                          )}
                        >
                          {client.status || 'na'}
                        </div></TableData>
                      <TableData className="text-[#4A4949] text-xs">
                        <Button
                          onClick={(e) => {
                            handleAccessOrganization(client.id || ''), e.stopPropagation();
                          }}
                          disabled={client.status === 'inactive'}
                          variant="default"
                          className={cn(
                            'text-xs w-auto rounded-2xl h-8 px-4 flex justify-center items-center capitalize text-center',
                            client.status === 'inactive'
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'text-green-500 bg-green-100 hover:bg-green-200',
                          )}
                        >
                          Access
                          {loadingId === client?.client?.id && (
                            <span className="ml-2 w-4 h-4 border-2 border-t-transparent rounded-full animate-spin border-green-900" />
                          )}
                        </Button>
                      </TableData>

                      {/* Actions */}
                      <TableData className="p-2 sticky right-0 bg-white group-hover:bg-[#F2F2F2]">
                        <div className="flex justify-end items-end gap-3 pr-6">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none">
                              <img src="/images/options.svg" className="w-5 h-5" alt="" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              {client.status !== 'inactive' && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    changePassword(client?.user?._id);
                                    e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Reset Password</Typography>
                                </DropdownMenuItem>
                              )}
                              {client.status !== 'inactive' && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('add-edit-client', true, client);
                                    e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Edit</Typography>
                                </DropdownMenuItem>
                              )}
                              {client.status === 'inactive' ? (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('Active-client', true, { id: client?.id });
                                    e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Active</Typography>
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('delete-client', true, { id: client?.id });
                                    e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Delete</Typography>
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableData>
                    </TableRow>
                  );
                })
              )}

              {entities.length === 0 && !isLoading && (
                <TableRow>
                  <TableData colSpan={7}>
                    <EntitiesNotFound name="Clients" />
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
      {dialogs['Active-client'] && <ActiveClient fetch={fetch} dialogKey="Active-client" />}
      {dialogs['add-edit-client'] && <AddEditClient fetchAgain={fetch} dialogKey="add-edit-client" />}
      {dialogs['delete-client'] && <DeleteClient fetch={fetch} dialogKey="delete-client" />}
      {dialogs['change-password'] && <ResetPassword dialogKey="change-password" />}
      {dialogs['invite-client'] && <InviteClient dialogKey="invite-client" />}
    </Fragment>
  );
};
export default Clients;
