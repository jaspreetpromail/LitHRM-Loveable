import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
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
import { useAuthStore, useClientsStore, useDialogStore, useSidebarStore } from '@/stores';
import { AuthModel } from '@/types/auth';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import ActiveClient from './components/active-client';
import AddEditClient from './components/add-edit-client';
import DeleteClient from './components/delete-client';
import ResetPassword from './components/reset-password';
import Pagination from '../shared/pagination';
import InviteClient from './components/invite-client';
interface IAccess {
  userId?: string;
}
const Clients = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { expanded } = useSidebarStore();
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
  const { access_login, user } = useAuthStore();
  const { goToRoute } = useRouteNavigator();
  const onSearch = (value: string) => {
    setFilters({ employeeName: value });
  };
  const onSelectChange = (value: string) => {
    if (value === 'all') {
      setFilters({});
    } else {
      setFilters({ ...filters, status: value });
    }
  };
  const changePassword = (id: string) => {
    onDialogChange('change-password', true, { id });
  };
  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<any>('organizations', {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch clients');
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
      console.error(error);
      toast.error('Could not access organization');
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 justify-items-center  gap-4 rounded-t-md px-4 py-3 bg-[#E3E5E7]">
        <DebouncedSearchInput
          className="w-full"
          onSearch={onSearch}
          value={filters.employeeName}
          placeholder="Search..."
        />
        <FilterSelect
          title="Status"
          className="w-full"
          placeholder="Filter by status"
          options={CLIENT_STATUS}
          onChange={onSelectChange}
        />
        <div className="flex justify-end w-full col-span-1 sm:col-span-2 md:col-span-2 lg:col-span-1 xl:col-span-2 items-center ">
          {/* <Button variant="primary" className="w-max gap-2" onClick={() => onDialogChange('add-edit-client', true)}>
            +Add Client
          </Button> */}
          <Button variant="primary" className="w-max gap-2" onClick={() => onDialogChange('invite-client', true)}>
            Invite
          </Button>
        </div>
      </div>
      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-250px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-200px)] lg:h-[calc(100dvh-172px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#A9ABAC] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Name</th>
                  <th className="p-2 font-thin">Company Name</th>
                  <th className="p-2 font-thin">Email</th>
                  <th className="p-2 font-thin">Plans</th>
                  <th className="p-2 font-thin">Status</th>
                  <th className="p-2 text-center font-thin">Access</th>
                  <th className="pr-7 font-thin text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {entities.length > 0 ? (
                  entities.map((client, index) => (
                    <tr key={index} className="hover:bg-[#F2F2F2]">
                      <td className="p-2 pl-6">
                        <Typography variant="table">{client?.fullName || 'na'}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{client.companyName || 'na'}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{client.email || 'na'}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{client.plan?.name || '0'}</Typography>
                      </td>
                      <td className="p-2">
                        <div
                          className={cn(
                            'capitalize w-max px-4 py-1 h-8 flex justify-center items-center rounded-2xl text-xs',
                            client.status === 'inactive' && 'bg-red-100 text-[#F35162]',
                            client.status === 'active' && 'bg-green-100 text-green-500',
                            client.status === 'pending' && 'bg-[#F1F2F2] text-[#52575D]',
                          )}
                        >
                          {client.status || 'na'}
                        </div>
                      </td>
                      <td align="center" className="p-2">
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
                      </td>
                      <td className="flex items-end p-2 pr-7 justify-end gap-3">
                        <div className="flex justify-center items-center gap-3">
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
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <EntitiesNotFound name="Client List" />
                    </td>
                  </tr>
                )}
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
      {dialogs['Active-client'] && <ActiveClient fetch={fetch} dialogKey="Active-client" />}
      {dialogs['add-edit-client'] && <AddEditClient fetchAgain={fetch} dialogKey="add-edit-client" />}
      {dialogs['delete-client'] && <DeleteClient fetch={fetch} dialogKey="delete-client" />}
      {dialogs['change-password'] && <ResetPassword dialogKey="change-password" />}
      {dialogs['invite-client'] && <InviteClient dialogKey="invite-client" />}
    </Fragment>
  );
};
export default Clients;
