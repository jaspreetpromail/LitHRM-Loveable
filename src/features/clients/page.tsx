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
import { search } from '@/http/generic-api';
import { useClientsStore, useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { useEffect, useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import AddEditClient from './components/add-edit-client';
import DeleteClient from './components/delete-client';
import ResetPassword from './components/reset-password';

const Clients = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();
  const { entities, filters, setFilters, setEntities, pageNo, pageSize } = useClientsStore();
  const { onDialogChange } = useDialogStore();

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

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<any>('organizations', {
        pageNo,
        pageSize,
      });
      if (response) setEntities(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const changePassword = (id: string) => {
    onDialogChange('change-password', true, { id });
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
          <Button variant="primary" className="w-max gap-2" onClick={() => onDialogChange('add-edit-client', true)}>
            +Add Client
          </Button>
        </div>
      </div>

      {!isLoading ? (
        <Fragment>
          <div
            className={cn(
              'bg-white shadow-lg h-[calc(100dvh-170px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-170px)] lg:h-[calc(100dvh-172px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
              expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
            )}
          >
            <table className="md:w-full w-max text-left">
              <thead className="text-[#a9abac] text-xs">
                <tr className="h-12 border-b">
                  <th className="pl-6 font-thin">Name</th>
                  <th className="p-2 font-thin">Company Name</th>
                  <th className="p-2 font-thin">Email</th>
                  <th className="p-2 font-thin">Plans</th>
                  <th className="p-2 font-thin">Status</th>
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
                            'capitalize w-max px-3 py-1 rounded-xl text-xs',
                            client.status === 'deleted' && 'bg-red-100 text-[#F35162]',
                            client.status === 'active' && 'bg-green-100 text-green-500',
                            client.status === 'pending' && 'bg-[#f1f2f2] text-[#52575D]',
                          )}
                        >
                          {client.status || 'na'}
                        </div>
                      </td>
                      <td className="flex items-end p-2 pr-7 justify-end gap-3">
                        <div className="flex justify-center items-center gap-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none">
                              <img src="/images/options.svg" className="w-5 h-5" alt="" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="mr-4 bg-white shadow-lg p-2 rounded-md">
                              {client.status !== 'deleted' && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    changePassword(client?.user?._id);
                                    e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Reset Password</Typography>
                                </DropdownMenuItem>
                              )}

                              {client.status !== 'deleted' && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    onDialogChange('add-edit-client', true, client);
                                    e.stopPropagation();
                                  }}
                                >
                                  <Typography variant="small">Edit</Typography>
                                </DropdownMenuItem>
                              )}

                              <DropdownMenuItem
                                onClick={(e) => {
                                  onDialogChange('delete-client', true, { id: client?.id });
                                  e.stopPropagation();
                                }}
                              >
                                <Typography variant="small">Delete</Typography>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6}>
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
      <AddEditClient fetchAgain={fetch} dialogKey="add-edit-client" />
      <DeleteClient fetch={fetch} dialogKey="delete-client" />
      <ResetPassword dialogKey="change-password" />
    </Fragment>
  );
};
export default Clients;
