import Loader from '@/components/common/loaders/loader';
import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { useClientsStore, useDialogStore, useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Edit, Trash } from 'lucide-react';
import { useState } from 'react';
import { Fragment } from 'react/jsx-runtime';
import EntitiesNotFound from '../shared/entities-not-found';
import Header, { HeaderPageTitle } from '../shared/header';
import DebouncedSearchInput from '@/components/common/debounced-input';
import FilterSelect from '@/components/common/filter-select';
import { CLIENT_STATUS } from '@/constants/select-options';
import AddEditClient from './components/add-edit-client';
import DeleteClient from './components/delete-client';

const Clients = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();
  const { entities: item, filters, setFilters } = useClientsStore();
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

  const fetchAgain = () => {
    fetchAgain();
  };

  const clientData = [
    {
      name: 'John Doe',
      companyName: 'Acme Corp',
      email: 'john.doe@acme.com',
      noOfEmployees: 120,
      status: 'active',
    },
    {
      name: 'Jane Smith',
      companyName: 'Globex Inc.',
      email: 'jane.smith@globex.com',
      noOfEmployees: 75,
      status: 'inactive',
    },
    {
      name: 'Michael Johnson',
      companyName: 'Soylent Systems',
      email: 'michael.j@soylent.com',
      noOfEmployees: 300,
      status: 'pending',
    },
    {
      name: 'Emily Davis',
      companyName: 'Initech',
      email: 'emily.d@initech.com',
      noOfEmployees: 45,
      status: 'active',
    },
  ];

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
                  <th className="p-2 font-thin">No of Employees</th>
                  <th className="p-2 font-thin">Status</th>
                  <th className="pr-7 font-thin text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientData.length > 0 ? (
                  clientData.map((client, index) => (
                    <tr key={index} className="hover:bg-[#F2F2F2]">
                      <td className="p-2 pl-6">
                        <Typography variant="table">{client.name}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{client.companyName}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{client.email}</Typography>
                      </td>
                      <td className="p-2">
                        <Typography variant="table">{client.noOfEmployees}</Typography>
                      </td>
                      <td className="p-2">
                        <div
                          className={cn(
                            'capitalize w-max px-3 py-1 rounded-xl text-xs',
                            client.status === 'inactive' && 'bg-red-100 text-[#F35162]',
                            client.status === 'active' && 'bg-green-100 text-green-500',
                            client.status === 'pending' && 'bg-[#f1f2f2] text-[#52575D]',
                          )}
                        >
                          {client.status}
                        </div>
                      </td>
                      <td className="flex items-end p-2 pr-6 justify-end gap-3">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-primary"
                          onClick={() => onDialogChange('add-edit-client', true, item)}
                        >
                          <Edit size={16} />
                        </Button>
                        <Button
                          size={'sm'}
                          variant={'outline'}
                          className="border-red-500 text-red-500"
                          onClick={() => onDialogChange('delete-client', true, { id: item })}
                        >
                          <Trash size={16} />
                        </Button>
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
      <AddEditClient fetchAgain={fetchAgain} dialogKey="add-edit-client" />
      <DeleteClient fetch={fetchAgain} dialogKey='delete-client' />
    </Fragment>
  );
};
export default Clients;
