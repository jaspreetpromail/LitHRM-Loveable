import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import EntitiesNotFound from '@/features/shared/entities-not-found';
import useMultiSelect from '@/hooks/useMultiSelect';
import { removeBulk, search } from '@/http/generic-api';
import { useAssetsStore, useDialogStore, useEmployeeStore, useSidebarStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRAssets } from '@/types/assets-access';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { Edit, Loader, Trash } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Header, { HeaderPageTitle } from '../shared/header';
import AddEditAssets from './components/add-edit-assets';
import DeleteAssets from './components/delete-assets';
import Pagination from '../shared/pagination';
import DebouncedSearchInput from '@/components/common/debounced-input';
import { IEmployee } from '@/types/employee';
import FilterSelect from '@/components/common/filter-select';
import { DESCRIPTION_TYPE, REPAIR_OPTIONS } from '@/constants/select-options';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import MultiSelectCheckbox from '@/components/common/multi-select-checkbox';

export interface IAssets {
  id: string;
  serialNumber: string;
  description: string;
  descriptionType: string;
  title: string;
}

const Assets = () => {
  const { onDialogChange, dialogs } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities: employee, setEntities: setEmployee } = useEmployeeStore();
  const {
    filters,
    setFilters,
    entities,
    setEntities,
    pageNo,
    pageSize,
    totalRecords,
    isNextDisabled,
    isPrevDisabled,
    setPageNumber,
    setPageSize,
    reset,
  } = useAssetsStore();
  const { hasPermission } = useUserPermissionsStore();
  const multiSelect = useMultiSelect(entities);
  const { expanded } = useSidebarStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);

  const handleFilterChange = (key: keyof typeof filters, value: any) => {
    if (filters[key] !== value) {
      if (value === 'all') {
        setFilters({ ...filters, [key]: '' });
      } else {
        setFilters({ ...filters, [key]: value });
      }
    }
  };

  const empOptions = [
    ...(employee?.map((item) => ({ value: item?.id, label: item?.fullName })) || []),
    { value: 'all', label: 'All' },
  ];

  const fetchEmployees = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
      });
      if (response) {
        setEmployee(response);
      }
    } catch (error) {
      toast.error('Error getting Employees ');
    } finally {
      setLoading(false);
    }
  };

  const deleteSelectedItems = async () => {
    if (!multiSelect.selectedCount) {
      toast.error('No assets selected');
      return;
    }
    const Ids = multiSelect.getSelectedKeys() as string[];

    try {
      if (!hasPermission('assetDetails', 'bulkDelete')) {
        return;
      }
      setLoading(true);
      const response = await removeBulk('assetDetails/bulk/delete', { ids: Ids });

      if (response) {
        toast.success('Selected Assets deleted successfully');
        multiSelect.clearSelection();
        fetch();
      }
    } catch (error) {
      toast.error('Failed to delete Assets');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetch = async () => {
    try {
      if (!hasPermission('assetDetails', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IRAssets>('assetDetails', {
        pageNo,
        pageSize,
        query: filters,
      });
      if (response) setEntities(response);
      localStorage.setItem('assetsData', JSON.stringify(response));
    } catch (error) {
      toast.error('Unable get Employee');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [filters, pageNo, pageSize]);

  useEffect(() => {
    //   if (hasPermission('attendances', 'search')) {
    fetchEmployees();
    //   }
  }, []);

  useEffect(() => {
    return () => {
      setFilters({});
      reset();
    };
  }, []);

  const showActionColumn = hasPermission('assetDetails', 'update') || hasPermission('assetDetails', 'delete');

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Assets</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Assets | Bteam" description="Assets page for Bteam" name="Bteam" type="webapp" />
      {multiSelect.selectedCount === 0 && (
        <div className="bg-[#E3E5E7] rounded-t-md px-4 py-3">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                <div className="w-full">
                  <DebouncedSearchInput
                    className="w-full"
                    onSearch={(value: string) => handleFilterChange('search', value)}
                    value={filters?.employeeName}
                    placeholder="Search..."
                  />
                </div>

                {/* <FilterSelect
                  className="w-full"
                  placeholder="Filter By Employees"
                  options={empOptions}
                  onChange={(value) => handleFilterChange('employeeId', value)}
                /> */}

                <FilterSelect
                  className="w-full"
                  placeholder="Filter By Type"
                  options={DESCRIPTION_TYPE}
                  onChange={(value) => handleFilterChange('type', value)}
                />

                <FilterSelect
                  className="w-full"
                  placeholder="IS Assigned"
                  options={REPAIR_OPTIONS}
                  onChange={(value) => handleFilterChange('isAssigned', value)}
                />
              </div>
            </div>

            <div className="flex justify-center lg:justify-end lg:items-end">
              {hasPermission('assetDetails', 'create') && (
                <Button
                  variant="primary"
                  className="w-full sm:w-auto lg:w-auto whitespace-nowrap px-6"
                  onClick={() => onDialogChange('add-assets', true)}
                >
                  + Add Assets
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
      {multiSelect.selectedCount > 0 && 
      // hasPermission('assetDetails', 'bulkDelete') && 
      (
        <div className="grid grid-cols-1 justify-items-end rounded-t-md h-16 px-4 py-3 bg-[#E3E5E7]">
          <Button variant="destructive" className="w-max text-sm" onClick={deleteSelectedItems}>
            Delete Selected Assets ({multiSelect.selectedCount})
          </Button>
        </div>
      )}

      <Fragment>
        <div
          className={cn(
            'bg-white shadow-lg overflow-y-auto overflow-x-auto duration-500 transition-all no-scrollbar',
            'h-[calc(100dvh-220px)] xs:h-[calc(100dvh-210px)] sm:h-[calc(100dvh-233px)] md:h-[calc(100dvh-200px)] lg:h-[calc(100dvh-182px)]',
            expanded ? 'w-full lg:w-[calc(100dvw-304px)]' : 'w-full lg:w-[calc(100dvw-129px)]',
          )}
        >
          <table className="w-full min-w-[900px] text-left">
            <thead className="text-[#a9abac] text-xs sticky top-0 bg-white z-10">
              <tr className="h-12 border-b">
                {/* {hasPermission('assetDetails', 'bulkDelete') && ( */}
                  <th className="pl-5 font-thin">
                    <MultiSelectCheckbox checked={multiSelect.isAllSelected} onCheckedChange={multiSelect.toggleAll} />
                  </th>
                {/* )} */}
                <th className="pl-3 sm:pl-5 p-2 font-thin ">Title</th>
                <th className="p-2 pl-6 font-thin ">Type</th>
                <th className="p-2 font-thin w-[200px] min-w-[180px]">Description</th>
                <th className="p-2 font-thin w-[250px] min-w-[130px]">Is Assigned</th>
                <th className="p-2 font-thin w-[150px] min-w-[110px]">Created At</th>
                <th className="p-2 font-thin w-[180px] min-w-[150px]">Comments</th>
                {showActionColumn && (
                  <th className="text-end font-thin pr-3 sm:pr-5 p-2 w-[120px] min-w-[100px]">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={11}>
                    <div className="h-96 flex justify-center items-center">
                      <Loader />
                    </div>
                  </td>
                </tr>
              ) : (
                entities?.map((item: IRAssets) => (
                  <tr key={item.id} className="hover:bg-[#F2F2F2]">
                    {/* {hasPermission('assetDetails', 'bulkDelete') && ( */}
                      <td className="pl-5 p-2">
                        <MultiSelectCheckbox
                          checked={multiSelect.isSelected(item)}
                          onCheckedChange={() => multiSelect.toggleItem(item)}
                        />
                      </td>
                     {/* )}  */}

                    <td className="pl-3 p-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="truncate max-w-[160px] cursor-pointer flex items-center gap-1">
                              <Typography variant="table" className="font-semibold">
                                {item.title || 'N/A'}
                              </Typography>
                              <Typography variant="table">/</Typography>
                              <Typography variant="table">{item.serialNumber ? item.serialNumber : '--'}</Typography>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                            <Typography variant="small" className="text-gray-700">
                              {item.title || 'N/A'} / {item.serialNumber ? item.serialNumber : '--'}
                            </Typography>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </td>

                    <td className="p-2">
                      <Typography
                        variant="table"
                        className={cn(
                          'px-3 py-1 m-3 text-xs items-center justify-center rounded-2xl capitalize transition-colors',
                          {
                            'bg-gray-200 text-gray-500 hover:bg-gray-200 box-shadow':
                              item?.descriptionType === 'assets',
                            'bg-blue-100 text-blue-400 hover:bg-blue-200 box-shadow':
                              item?.descriptionType === 'access',
                          },
                        )}
                      >
                        {item.descriptionType
                          ? item.descriptionType.charAt(0).toUpperCase() + item.descriptionType.slice(1)
                          : 'N/a'}
                      </Typography>
                    </td>

                    <td className="p-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="truncate max-w-[280px] max-h-[200px] cursor-pointer text-xs text-gray-700">
                              {item?.description ? (
                                <span dangerouslySetInnerHTML={{ __html: item.description }} />
                              ) : (
                                'N/A'
                              )}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                            {item?.description ? (
                              <div
                                className="text-gray-700 text-sm"
                                dangerouslySetInnerHTML={{ __html: item.description }}
                              />
                            ) : (
                              <Typography variant="small" className="text-gray-700">
                                N/A
                              </Typography>
                            )}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </td>

                    {item.employee && (
                      <td className="p-2 w-20">
                        <Typography variant="table">
                          {Array.isArray(item.employee) && item.employee.length > 0
                            ? item.employee.map((emp) => emp.fullName).join(', ')
                            : '--'}
                        </Typography>
                      </td>
                    )}

                    <td className="p-2">
                      <Typography variant="table">
                        {item.createdAt ? dateUtil(item.createdAt).format('dd-MM-yyyy') : '--'}
                      </Typography>
                    </td>

                    <td className="p-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="truncate max-w-[160px] cursor-pointer">
                              <Typography variant="table">{item?.needRepair?.comments || '--'}</Typography>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-100 shadow-md max-w-xs break-words">
                            <Typography variant="small" className="text-gray-700">
                              {item?.needRepair?.comments || '--'}
                            </Typography>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </td>

                    {showActionColumn && (
                      <td className="pr-3 sm:pr-5 p-2 text-end">
                        <div className="flex justify-end gap-1 sm:gap-2">
                          {hasPermission('assetDetails', 'update') && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              onClick={() => onDialogChange('add-assets', true, item)}
                            >
                              <Edit size={16} />
                            </Button>
                          )}
                          {hasPermission('assetDetails', 'delete') && (
                            <Button
                              size={'sm'}
                              variant={'outline'}
                              className="border-red-500 text-red-500"
                              onClick={() => onDialogChange('delete-assets', true, { id: item.id })}
                            >
                              <Trash size={16} />
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
              {entities.length === 0 && (
                <tr>
                  <td align="center" colSpan={showActionColumn ? 11 : 10}>
                    <EntitiesNotFound name="Assets" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Fragment>
      {!requestLoading && (
        <Pagination
          pageNo={pageNo}
          pageSize={pageSize}
          totalRecords={totalRecords}
          isNextDisabled={isNextDisabled}
          isPrevDisabled={isPrevDisabled}
          setPageNumber={setPageNumber}
          setPageSize={setPageSize}
        />
      )}
      {dialogs['delete-assets'] && <DeleteAssets refetch={fetch} dialogKey="delete-assets" />}
      {dialogs['add-assets'] && <AddEditAssets dialogKey="add-assets" refetch={fetch} />}
    </Fragment>
  );
};

export default Assets;
